
const calculateButton = document.getElementById("calculateButton");
const ec2Configuration = document.getElementById("ec2Configuration");
const ebsConfiguration = document.getElementById("ebsConfiguration");
const calculationStatus = document.getElementById("calculationStatus");

const serviceSearch = document.getElementById("serviceSearch");
const categoryFilter = document.getElementById("categoryFilter");
const serviceGrid = document.getElementById("serviceGrid");

let awsServices = [];
// Update AWS service statistics
function updateServiceStatistics() {
    const total = awsServices.length;

    const active = awsServices.filter(
        service => service.status === "active"
    ).length;

    const comingSoon = total - active;

    document.getElementById("totalServiceCount").textContent = total;
    document.getElementById("activeServiceCount").textContent = active;
    document.getElementById("comingSoonCount").textContent = comingSoon;
}
async function loadAwsServices() {
    try {
        const response = await fetch("/api/services");
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error("Unable to load AWS services.");
        }

       awsServices = result.data;

updateServiceStatistics();
renderAwsServices();

        console.log("AWS service catalogue loaded:", awsServices);
        console.log("Total registered services:", awsServices.length);

        return awsServices;

    } catch (error) {
        console.error("AWS service loading error:", error);

        serviceGrid.innerHTML =
            "<p>Unable to load AWS services. Please refresh the page.</p>";

        calculationStatus.textContent =
            "Unable to load the AWS service catalogue.";

        return [];
    }
}

// Render services based on the current search.
function renderAwsServices() {
    const searchTerm = serviceSearch.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredServices = awsServices.filter(service => {
        const matchesSearch =
            service.name.toLowerCase().includes(searchTerm) ||
            service.id.toLowerCase().includes(searchTerm) ||
            service.category.toLowerCase().includes(searchTerm) ||
            service.description?.toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "all" ||
            service.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    serviceGrid.innerHTML = "";

    if (filteredServices.length === 0) {
        serviceGrid.innerHTML =
            "<p>No AWS services found. Try another search.</p>";
        return;
    }

    filteredServices.forEach(service => {
        const isActive = service.status === "active";

        const card = document.createElement("label");

        card.className = isActive
            ? "service-card"
            : "service-card disabled-service";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.disabled = !isActive;
        checkbox.dataset.serviceId = service.id;

        if (service.id === "ec2" || service.id === "ebs") {
            checkbox.id = `${service.id}Enabled`;
            checkbox.checked = true;
        }

        const content = document.createElement("div");
        content.className = "service-card-content";

        const icon = document.createElement("span");
        icon.className = "service-icon";
        icon.textContent = service.id.toUpperCase();

        const name = document.createElement("strong");
        name.textContent = service.name;

        const description = document.createElement("p");
        description.textContent = isActive
            ? "Available for infrastructure cost estimation."
            : "Cost estimation support is coming soon.";

        const category = document.createElement("span");
        category.className = "service-category";
        category.textContent = isActive
            ? service.category.toUpperCase()
            : `${service.category.toUpperCase()} · COMING SOON`;

        content.append(icon, name, description, category);
        card.append(checkbox, content);

        serviceGrid.appendChild(card);

        if (isActive) {
            card.addEventListener("click", event => {
                if (event.target === checkbox) return;

                setTimeout(() => {
                    if (checkbox.checked) {
                        openResourceConfiguration(service.id);
                    }
                }, 0);
            });
        }

        checkbox.addEventListener("change", () => {
            updateResourcePanels();

            if (checkbox.checked) {
                openResourceConfiguration(service.id);
            }
        });
    });

    updateResourcePanels();
}

// Search services as the user types.
serviceSearch.addEventListener("input", renderAwsServices);

// Filter services when a category is selected.
categoryFilter.addEventListener("change", renderAwsServices);

// Navigate to the matching configuration.
function openResourceConfiguration(serviceId) {
    const configurationPanels = {
        ec2: ec2Configuration,
        ebs: ebsConfiguration
    };

    const panel = configurationPanels[serviceId];

    if (!panel) {
        return;
    }

    document.getElementById("configuration").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    panel.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    calculationStatus.textContent =
        `Configure ${serviceId.toUpperCase()} and calculate your infrastructure cost.`;
}

// Show or hide resource configuration panels.
function updateResourcePanels() {
    const ec2Selected =
        Boolean(document.getElementById("ec2Enabled")?.checked);

    const ebsSelected =
        Boolean(document.getElementById("ebsEnabled")?.checked);

    ec2Configuration.style.display =
        ec2Selected ? "block" : "none";

    ebsConfiguration.style.display =
        ebsSelected ? "block" : "none";

    document.getElementById("selectedServices").textContent =
        Number(ec2Selected) + Number(ebsSelected);
}

function formatDate(dateValue) {
    if (!dateValue) return "Not applicable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleDateString();
}

function updateCostDisplay(data) {
    document.getElementById("totalCost").textContent = data.totalCost;
    document.getElementById("computeCost").textContent = data.computeCost;
    document.getElementById("storageCost").textContent = data.storageCost;

    document.getElementById("breakdownCompute").textContent =
        data.computeCost;

    document.getElementById("breakdownStorage").textContent =
        data.storageCost;

    document.getElementById("breakdownTotal").textContent =
        data.totalCost;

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
    const ec2Selected =
        document.getElementById("ec2Enabled").checked;

    const ebsSelected =
        document.getElementById("ebsEnabled").checked;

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
                result.message ||
                "Unable to calculate infrastructure cost."
            );
        }

        updateCostDisplay(result.data);

        calculationStatus.textContent =
            "Infrastructure cost calculated successfully.";

        document.getElementById("breakdown").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        console.error("CloudBudget calculation error:", error);

        calculationStatus.textContent = error.message;

        alert(error.message || "Unable to connect to CloudBudget server.");

    } finally {
        calculateButton.disabled = false;
        calculateButton.textContent =
            "Calculate Infrastructure Cost";
    }
});

async function initializeDashboard() {
    await loadAwsServices();
}

initializeDashboard();
// Back to Top Button

const backToTopButton = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
        backToTopButton.style.display = "block";
    } else {
        backToTopButton.style.display = "none";
    }
});

backToTopButton.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});