const calculateButton = document.getElementById("calculateButton");

const ec2Enabled = document.getElementById("ec2Enabled");
const ebsEnabled = document.getElementById("ebsEnabled");

const ec2Configuration = document.getElementById("ec2Configuration");
const ebsConfiguration = document.getElementById("ebsConfiguration");

const calculationStatus = document.getElementById("calculationStatus");

// Show or hide resource configuration panels.
function updateResourcePanels() {
    ec2Configuration.style.display = ec2Enabled.checked ? "block" : "none";
    ebsConfiguration.style.display = ebsEnabled.checked ? "block" : "none";

    const selectedCount =
        Number(ec2Enabled.checked) + Number(ebsEnabled.checked);

    document.getElementById("selectedServices").textContent =
        selectedCount;
}

ec2Enabled.addEventListener("change", updateResourcePanels);
ebsEnabled.addEventListener("change", updateResourcePanels);

// Format pricing dates safely.
function formatDate(dateValue) {
    if (!dateValue) {
        return "Not applicable";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString();
}

// Update the cost dashboard.
function updateCostDisplay(data) {
    document.getElementById("totalCost").textContent = data.totalCost;
    document.getElementById("computeCost").textContent = data.computeCost;
    document.getElementById("storageCost").textContent = data.storageCost;

    document.getElementById("breakdownCompute").textContent = data.computeCost;
    document.getElementById("breakdownStorage").textContent = data.storageCost;
    document.getElementById("breakdownTotal").textContent = data.totalCost;

    document.getElementById("hourlyPrice").textContent =
        data.hourlyPrice == null
            ? "Not applicable"
            : Number(data.hourlyPrice).toFixed(4);

    document.getElementById("region").textContent =
        data.region || "Not available";

    document.getElementById("effectiveDate").textContent =
        formatDate(data.effectiveDate);

    document.getElementById("storageEffectiveDate").textContent =
        formatDate(data.storageEffectiveDate);
}

// Calculate infrastructure costs.
calculateButton.addEventListener("click", async () => {
    const ec2Selected = ec2Enabled.checked;
    const ebsSelected = ebsEnabled.checked;

    if (!ec2Selected && !ebsSelected) {
        alert("Please select at least one AWS service.");
        return;
    }

    const requestData = {
        resources: {
            ec2: {
                enabled: ec2Selected,
                instanceType: document.getElementById("instanceType").value.trim(),
                instanceCount: Number(
                    document.getElementById("instanceCount").value
                )
            },
            ebs: {
                enabled: ebsSelected,
                storage: Number(
                    document.getElementById("storage").value
                ),
                volumeCount: Number(
                    document.getElementById("volumeCount").value
                )
            }
        }
    };

    console.log("CloudBudget request:", requestData);

    try {
        calculateButton.disabled = true;
        calculateButton.textContent = "Calculating...";
        calculationStatus.textContent =
            "Retrieving AWS pricing and calculating costs...";

        const response = await fetch("/api/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(requestData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || "Unable to calculate infrastructure cost."
            );
        }

        updateCostDisplay(result.data);

        calculationStatus.textContent =
            "Infrastructure cost calculated successfully.";

    } catch (error) {
        console.error("CloudBudget calculation error:", error);
        calculationStatus.textContent = error.message;
        alert(error.message || "Unable to connect to CloudBudget server.");

    } finally {
        calculateButton.disabled = false;
        calculateButton.textContent = "Calculate Infrastructure Cost";
    }
});

// Initialize dashboard.
updateResourcePanels();