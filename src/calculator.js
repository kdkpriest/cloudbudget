function calculateCloudCost(data) {
    const prices = {
        t3_micro: 8.50,
        t3_small: 17.00,
        t3_medium: 34.00
    };

    const instanceType = data.instanceType;
    const instanceCount = Number(data.instanceCount);
    const storage = Number(data.storage);

    if (!prices[instanceType]) {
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

    const computeCost = prices[instanceType] * instanceCount;

    const storagePricePerGB = 0.08;
    const storageCost = storage * storagePricePerGB;

    const totalCost = computeCost + storageCost;

    return {
        computeCost: computeCost.toFixed(2),
        storageCost: storageCost.toFixed(2),
        totalCost: totalCost.toFixed(2)
    };
}

module.exports = calculateCloudCost;