
const {
    getEc2HourlyPrice,
    getEbsGp3Price
} = require("./services/awsPricing");

async function calculateCloudCost(data) {
    const instanceType = data.instanceType;
    const instanceCount = Number(data.instanceCount);
    const storage = Number(data.storage);

    const supportedInstances = [
        "t3.micro",
        "t3.small",
        "t3.medium",
        "t3.large",
        "t3.xlarge"
    ];

    if (!supportedInstances.includes(instanceType)) {
        throw new Error("Invalid instance type");
    }

    if (
        !Number.isInteger(instanceCount) ||
        !Number.isFinite(storage) ||
        instanceCount < 1 ||
        storage < 0
    ) {
        throw new Error("Invalid quantity or storage value");
    }

    const [instancePricing, storagePricing] = await Promise.all([
        getEc2HourlyPrice(instanceType),
        getEbsGp3Price()
    ]);

    const monthlyComputeCost =
        instancePricing.hourlyPrice * 730 * instanceCount;

    const storageCost =
        storage * storagePricing.pricePerGBMonth;

    const totalCost = monthlyComputeCost + storageCost;

    return {
        computeCost: monthlyComputeCost.toFixed(2),
        storageCost: storageCost.toFixed(2),
        totalCost: totalCost.toFixed(2),
        hourlyPrice: instancePricing.hourlyPrice,
        storagePricePerGB: storagePricing.pricePerGBMonth,
        region: instancePricing.region,
        effectiveDate: instancePricing.effectiveDate,
        storageEffectiveDate: storagePricing.effectiveDate
    };
}

module.exports = calculateCloudCost;
