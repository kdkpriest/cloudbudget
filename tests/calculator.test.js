
jest.mock("../src/services/awsPricing", () => ({
    getEc2HourlyPrice: jest.fn(),
    getEbsGp3Price: jest.fn()
}));

const {
    getEc2HourlyPrice,
    getEbsGp3Price
} = require("../src/services/awsPricing");

const calculateCloudCost = require("../src/calculator");

describe("CloudBudget Calculator", () => {
    beforeEach(() => {
        jest.clearAllMocks();

        getEc2HourlyPrice.mockResolvedValue({
            instanceType: "t3.micro",
            hourlyPrice: 0.0104,
            region: "us-east-1",
            effectiveDate: "2026-12-01T00:00:00Z"
        });

        getEbsGp3Price.mockResolvedValue({
            volumeType: "gp3",
            pricePerGBMonth: 0.08,
            effectiveDate: "2026-12-01T00:00:00Z"
        });
    });

    // Existing tests

    test("calculates monthly EC2 compute cost", async () => {
        const result = await calculateCloudCost({
            instanceType: "t3.micro",
            instanceCount: 1,
            storage: 20
        });

        expect(result.computeCost).toBe("7.59");
    });

    test("calculates EBS gp3 storage cost", async () => {
        const result = await calculateCloudCost({
            instanceType: "t3.micro",
            instanceCount: 1,
            storage: 20
        });

        expect(result.storageCost).toBe("1.60");
    });

    test("calculates the total monthly cost", async () => {
        const result = await calculateCloudCost({
            instanceType: "t3.micro",
            instanceCount: 1,
            storage: 20
        });

        expect(result.totalCost).toBe("9.19");
    });

    test("rejects an unsupported instance type", async () => {
        await expect(
            calculateCloudCost({
                instanceType: "t3.invalid",
                instanceCount: 1,
                storage: 20
            })
        ).rejects.toThrow("Invalid instance type");
    });

    test("rejects an invalid instance count", async () => {
        await expect(
            calculateCloudCost({
                instanceType: "t3.micro",
                instanceCount: 0,
                storage: 20
            })
        ).rejects.toThrow("Invalid quantity or storage value");
    });

    test("rejects negative storage", async () => {
        await expect(
            calculateCloudCost({
                instanceType: "t3.micro",
                instanceCount: 1,
                storage: -10
            })
        ).rejects.toThrow("Invalid quantity or storage value");
    });

    // New tests for independent resource selection

    test("calculates EC2 without EBS storage", async () => {
        const result = await calculateCloudCost({
            resources: {
                ec2: {
                    enabled: true,
                    instanceType: "t3.micro",
                    instanceCount: 1
                },
                ebs: {
                    enabled: false
                }
            }
        });

        expect(result.computeCost).toBe("7.59");
        expect(result.storageCost).toBe("0.00");
        expect(result.totalCost).toBe("7.59");

        expect(getEc2HourlyPrice).toHaveBeenCalledTimes(1);
        expect(getEbsGp3Price).not.toHaveBeenCalled();
    });

    test("calculates EBS without an EC2 instance", async () => {
        const result = await calculateCloudCost({
            resources: {
                ec2: {
                    enabled: false
                },
                ebs: {
                    enabled: true,
                    storage: 20,
                    volumeCount: 1
                }
            }
        });

        expect(result.computeCost).toBe("0.00");
        expect(result.storageCost).toBe("1.60");
        expect(result.totalCost).toBe("1.60");

        expect(getEc2HourlyPrice).not.toHaveBeenCalled();
        expect(getEbsGp3Price).toHaveBeenCalledTimes(1);
    });

    test("calculates EC2 and EBS together when both are selected", async () => {
        const result = await calculateCloudCost({
            resources: {
                ec2: {
                    enabled: true,
                    instanceType: "t3.micro",
                    instanceCount: 1
                },
                ebs: {
                    enabled: true,
                    storage: 20,
                    volumeCount: 1
                }
            }
        });

        expect(result.computeCost).toBe("7.59");
        expect(result.storageCost).toBe("1.60");
        expect(result.totalCost).toBe("9.19");

        expect(getEc2HourlyPrice).toHaveBeenCalledTimes(1);
        expect(getEbsGp3Price).toHaveBeenCalledTimes(1);
    });
});
