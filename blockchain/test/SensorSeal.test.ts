import { expect } from "chai";
import { ethers } from "hardhat";
import { SensorSeal } from "../typechain-types";
import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

describe("SensorSeal", function () {
  let sensorSeal: SensorSeal;
  let owner: HardhatEthersSigner;
  let alice: HardhatEthersSigner;
  let bob: HardhatEthersSigner;

  const SAMPLE_URI = "ipfs://QmSampleHash123";
  const SAMPLE_URI_2 = "ipfs://QmSampleHash456";

  function randomHash(): string {
    return ethers.keccak256(ethers.toUtf8Bytes(Math.random().toString()));
  }

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("SensorSeal");
    sensorSeal = await factory.deploy();
    await sensorSeal.waitForDeployment();
  });

  // ─── 1. Deployment ───────────────────────────────────────────────

  describe("Deployment", function () {
    it("should have correct name and symbol", async function () {
      expect(await sensorSeal.name()).to.equal("SensorSeal");
      expect(await sensorSeal.symbol()).to.equal("SEAL");
    });

    it("should set deployer as owner", async function () {
      expect(await sensorSeal.owner()).to.equal(owner.address);
    });

    it("should start with zero devices and attestations", async function () {
      expect(await sensorSeal.totalDevices()).to.equal(0);
      expect(await sensorSeal.totalAttestations()).to.equal(0);
    });
  });

  // ─── 2. Device Registration ──────────────────────────────────────

  describe("Device Registration", function () {
    it("should mint a device NFT with correct tokenId starting at 0", async function () {
      const tx = await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      await tx.wait();
      expect(await sensorSeal.ownerOf(0)).to.equal(alice.address);
    });

    it("should set the tokenURI correctly", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      expect(await sensorSeal.tokenURI(0)).to.equal(SAMPLE_URI);
    });

    it("should increment totalDevices", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      expect(await sensorSeal.totalDevices()).to.equal(1);
      await sensorSeal.connect(bob).registerDevice(SAMPLE_URI_2);
      expect(await sensorSeal.totalDevices()).to.equal(2);
    });

    it("should emit DeviceRegistered event with correct args", async function () {
      await expect(sensorSeal.connect(alice).registerDevice(SAMPLE_URI))
        .to.emit(sensorSeal, "DeviceRegistered")
        .withArgs(0, alice.address, SAMPLE_URI);
    });

    it("should increment tokenId for subsequent registrations", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      await expect(sensorSeal.connect(bob).registerDevice(SAMPLE_URI_2))
        .to.emit(sensorSeal, "DeviceRegistered")
        .withArgs(1, bob.address, SAMPLE_URI_2);
    });

    it("should allow the same user to register multiple devices", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI_2);
      expect(await sensorSeal.ownerOf(0)).to.equal(alice.address);
      expect(await sensorSeal.ownerOf(1)).to.equal(alice.address);
      expect(await sensorSeal.totalDevices()).to.equal(2);
    });
  });

  // ─── 3. Attestation ──────────────────────────────────────────────

  describe("Attestation", function () {
    let dataHash: string;

    beforeEach(async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      dataHash = ethers.keccak256(
        ethers.toUtf8Bytes(JSON.stringify({ temperature: 22.5, humidity: 60 }))
      );
    });

    it("should allow device owner to attest a reading", async function () {
      await expect(sensorSeal.connect(alice).attestReading(0, dataHash)).to.not
        .be.reverted;
    });

    it("should revert when non-owner tries to attest", async function () {
      await expect(
        sensorSeal.connect(bob).attestReading(0, dataHash)
      ).to.be.revertedWith("Not device owner");
    });

    it("should revert when attesting a duplicate hash", async function () {
      await sensorSeal.connect(alice).attestReading(0, dataHash);
      await expect(
        sensorSeal.connect(alice).attestReading(0, dataHash)
      ).to.be.revertedWith("Hash already attested");
    });

    it("should emit ReadingAttested event with correct args", async function () {
      const tx = sensorSeal.connect(alice).attestReading(0, dataHash);
      await expect(tx)
        .to.emit(sensorSeal, "ReadingAttested")
        .withArgs(0, dataHash, () => true, alice.address);
    });

    it("should store attestation data correctly", async function () {
      await sensorSeal.connect(alice).attestReading(0, dataHash);
      const attestation = await sensorSeal.hashToAttestation(dataHash);
      expect(attestation.deviceTokenId).to.equal(0);
      expect(attestation.dataHash).to.equal(dataHash);
      expect(attestation.attestedBy).to.equal(alice.address);
      expect(attestation.timestamp).to.be.greaterThan(0);
    });

    it("should mark hash as existing", async function () {
      expect(await sensorSeal.hashExists(dataHash)).to.be.false;
      await sensorSeal.connect(alice).attestReading(0, dataHash);
      expect(await sensorSeal.hashExists(dataHash)).to.be.true;
    });

    it("should increment totalAttestations", async function () {
      await sensorSeal.connect(alice).attestReading(0, dataHash);
      expect(await sensorSeal.totalAttestations()).to.equal(1);

      const hash2 = randomHash();
      await sensorSeal.connect(alice).attestReading(0, hash2);
      expect(await sensorSeal.totalAttestations()).to.equal(2);
    });

    it("should add attestation to device attestation list", async function () {
      await sensorSeal.connect(alice).attestReading(0, dataHash);
      const attestations = await sensorSeal.getDeviceAttestations(0);
      expect(attestations.length).to.equal(1);
      expect(attestations[0].dataHash).to.equal(dataHash);
    });

    it("should reject duplicate hash even across different devices", async function () {
      await sensorSeal.connect(bob).registerDevice(SAMPLE_URI_2);
      await sensorSeal.connect(alice).attestReading(0, dataHash);
      await expect(
        sensorSeal.connect(bob).attestReading(1, dataHash)
      ).to.be.revertedWith("Hash already attested");
    });
  });

  // ─── 4. Verification ─────────────────────────────────────────────

  describe("Verification", function () {
    let dataHash: string;

    beforeEach(async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      dataHash = ethers.keccak256(
        ethers.toUtf8Bytes(JSON.stringify({ temperature: 22.5 }))
      );
      await sensorSeal.connect(alice).attestReading(0, dataHash);
    });

    it("should return true and correct data for attested hash", async function () {
      const [exists, attestation] =
        await sensorSeal.verifyReading(dataHash);
      expect(exists).to.be.true;
      expect(attestation.deviceTokenId).to.equal(0);
      expect(attestation.dataHash).to.equal(dataHash);
      expect(attestation.attestedBy).to.equal(alice.address);
    });

    it("should return false for non-existent hash", async function () {
      const fakeHash = randomHash();
      const [exists] = await sensorSeal.verifyReading(fakeHash);
      expect(exists).to.be.false;
    });

    it("should return zero values for non-existent attestation fields", async function () {
      const fakeHash = randomHash();
      const [exists, attestation] = await sensorSeal.verifyReading(fakeHash);
      expect(exists).to.be.false;
      expect(attestation.deviceTokenId).to.equal(0);
      expect(attestation.dataHash).to.equal(ethers.ZeroHash);
      expect(attestation.attestedBy).to.equal(ethers.ZeroAddress);
      expect(attestation.timestamp).to.equal(0);
    });
  });

  // ─── 5. Multiple Devices & Owners ────────────────────────────────

  describe("Multiple Devices and Owners", function () {
    it("should maintain independent attestation lists per device", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      await sensorSeal.connect(bob).registerDevice(SAMPLE_URI_2);

      const hash1 = randomHash();
      const hash2 = randomHash();

      await sensorSeal.connect(alice).attestReading(0, hash1);
      await sensorSeal.connect(bob).attestReading(1, hash2);

      const attestationsDevice0 = await sensorSeal.getDeviceAttestations(0);
      const attestationsDevice1 = await sensorSeal.getDeviceAttestations(1);

      expect(attestationsDevice0.length).to.equal(1);
      expect(attestationsDevice1.length).to.equal(1);
      expect(attestationsDevice0[0].dataHash).to.equal(hash1);
      expect(attestationsDevice1[0].dataHash).to.equal(hash2);
    });

    it("should track attestation count per device correctly", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      await sensorSeal.connect(bob).registerDevice(SAMPLE_URI_2);

      await sensorSeal.connect(alice).attestReading(0, randomHash());
      await sensorSeal.connect(alice).attestReading(0, randomHash());
      await sensorSeal.connect(bob).attestReading(1, randomHash());

      expect(await sensorSeal.getDeviceAttestationCount(0)).to.equal(2);
      expect(await sensorSeal.getDeviceAttestationCount(1)).to.equal(1);
    });

    it("should correctly report totalDevices and totalAttestations", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      await sensorSeal.connect(bob).registerDevice(SAMPLE_URI_2);

      await sensorSeal.connect(alice).attestReading(0, randomHash());
      await sensorSeal.connect(alice).attestReading(0, randomHash());
      await sensorSeal.connect(bob).attestReading(1, randomHash());

      expect(await sensorSeal.totalDevices()).to.equal(2);
      expect(await sensorSeal.totalAttestations()).to.equal(3);
    });
  });

  // ─── 6. Edge Cases ────────────────────────────────────────────────

  describe("Edge Cases", function () {
    it("should revert when attesting to a non-existent device", async function () {
      const hash = randomHash();
      await expect(
        sensorSeal.connect(alice).attestReading(999, hash)
      ).to.be.revertedWithCustomError(sensorSeal, "ERC721NonexistentToken");
    });

    it("should handle zero hash attestation", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      const zeroHash = ethers.ZeroHash;
      await expect(sensorSeal.connect(alice).attestReading(0, zeroHash)).to.not
        .be.reverted;
      expect(await sensorSeal.hashExists(zeroHash)).to.be.true;
    });

    it("should return empty array for device with no attestations", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      const attestations = await sensorSeal.getDeviceAttestations(0);
      expect(attestations.length).to.equal(0);
    });

    it("should return 0 for attestation count of device with no attestations", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      expect(await sensorSeal.getDeviceAttestationCount(0)).to.equal(0);
    });

    it("should return 0 for attestation count of non-existent device", async function () {
      expect(await sensorSeal.getDeviceAttestationCount(999)).to.equal(0);
    });

    it("should return empty array for attestations of non-existent device", async function () {
      const attestations = await sensorSeal.getDeviceAttestations(999);
      expect(attestations.length).to.equal(0);
    });

    it("should store multiple attestations for same device in order", async function () {
      await sensorSeal.connect(alice).registerDevice(SAMPLE_URI);
      const hashes = [randomHash(), randomHash(), randomHash()];

      for (const h of hashes) {
        await sensorSeal.connect(alice).attestReading(0, h);
      }

      const attestations = await sensorSeal.getDeviceAttestations(0);
      expect(attestations.length).to.equal(3);
      for (let i = 0; i < 3; i++) {
        expect(attestations[i].dataHash).to.equal(hashes[i]);
      }
    });
  });
});
