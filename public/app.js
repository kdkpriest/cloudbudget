
const calculateButton = document.getElementById("calculateButton");

calculateButton.addEventListener("click", async () => {
    const instanceType = document.getElementById("instanceType").value;
    const instanceCount = document.getElementById("instanceCount").value;
    const storage = document.getElementById("storage").value;

    const requestData = {
        instanceType,
        instanceCount,
        storage
    };

    try {
        calculateButton.disabled = true;
        calculateButton.textContent = "Calculating...";

        const response = await fetch("/api/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            alert(result.message || "Unable to calculate cost.");
            return;
        }

        document.getElementById("hourlyPrice").textContent =
            Number(result.data.hourlyPrice).toFixed(4);

        document.getElementById("computeCost").textContent =
            result.data.computeCost;

        document.getElementById("storageCost").textContent =
            result.data.storageCost;

        document.getElementById("totalCost").textContent =
            result.data.totalCost;

        document.getElementById("region").textContent =
            result.data.region;

        document.getElementById("effectiveDate").textContent =
            new Date(result.data.effectiveDate).toLocaleDateString();

        document.getElementById("storageEffectiveDate").textContent =
            new Date(result.data.storageEffectiveDate).toLocaleDateString();

    } catch (error) {
        console.error(error);
        alert("Unable to connect to the CloudBudget server.");
    } finally {
        calculateButton.disabled = false;
        calculateButton.textContent = "Calculate Cost";
    }
});
