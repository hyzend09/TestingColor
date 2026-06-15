window.onload = () => {

    const tempValue = document.getElementById("tempValue");
    const humidValue = document.getElementById("humidValue");
    const dustValue = document.getElementById("dustValue");
    const tableBody = document.getElementById("historyTableBody");

    // ================= CHART INIT =================

    const tempChart = new Chart(
        document.getElementById("tempChart"),
        {
            type: "line",
            data: {
                labels: [],
                datasets: [{
                    label: "Temperature",
                    data: [],
                    borderColor: "orange",
                    tension: 0.4
                }]
            }
        }
    );

    const humidChart = new Chart(
        document.getElementById("humidChart"),
        {
            type: "line",
            data: {
                labels: [],
                datasets: [{
                    label: "Humidity",
                    data: [],
                    borderColor: "skyblue",
                    tension: 0.4
                }]
            }
        }
    );

    const dustChart = new Chart(
        document.getElementById("dustChart"),
        {
            type: "line",
            data: {
                labels: [],
                datasets: [{
                    label: "Dust",
                    data: [],
                    borderColor: "lightgreen",
                    tension: 0.4
                }]
            }
        }
    );

    // ================= FIREBASE =================

    database.ref("/IoT_Based_Environmental/history")
        .on("value", (snapshot) => {

            const dataList = [];

            snapshot.forEach((child) => {
                dataList.push(child.val());
            });

            if (dataList.length === 0) return;

            // ================= LATEST DATA =================

            const latest = dataList[dataList.length - 1];

            const latestTemp = Number(latest.nhiet_do);
            const latestHumid = Number(latest.do_am);
            const latestDust = Number(latest.bui_min);

            tempValue.innerText = latestTemp + "°C";
            humidValue.innerText = latestHumid + "%";
            dustValue.innerText = latestDust;

            // ================= VALUE COLOR =================
            // Temperature:
            // >= 40: Danger
            // >= 35: Warning
            // otherwise: Safe

            tempValue.style.color =
                latestTemp >= 40 ? "red" :
                latestTemp >= 35 ? "orange" : "green";

            // Humidity:
            // > 70: Danger
            // < 30 hoặc > 60: Warning
            // 30 - 60: Safe

            humidValue.style.color =
                latestHumid > 70 ? "red" :
                (latestHumid < 30 || latestHumid > 60) ? "orange" : "green";

            // Dust:
            // >= 70: Danger
            // >= 50: Warning
            // otherwise: Safe

            dustValue.style.color =
                latestDust >= 70 ? "red" :
                latestDust >= 50 ? "orange" : "green";

            // ================= CHART 10 LATEST POINTS =================

            const chartData = dataList.slice(-10);

            const labels = [];
            const temps = [];
            const humids = [];
            const dusts = [];

            chartData.forEach(item => {
                labels.push(item.timestamp || "");
                temps.push(Number(item.nhiet_do));
                humids.push(Number(item.do_am));
                dusts.push(Number(item.bui_min));
            });

            tempChart.data.labels = labels;
            tempChart.data.datasets[0].data = temps;
            tempChart.update();

            humidChart.data.labels = labels;
            humidChart.data.datasets[0].data = humids;
            humidChart.update();

            dustChart.data.labels = labels;
            dustChart.data.datasets[0].data = dusts;
            dustChart.update();

            // ================= HISTORY TABLE 30 LATEST =================

            tableBody.innerHTML = "";

            dataList
                .slice()
                .reverse()
                .slice(0, 30)
                .forEach(item => {

                    const temp = Number(item.nhiet_do);
                    const humid = Number(item.do_am);
                    const dust = Number(item.bui_min);

                    let status = "Safe";
                    let note = "Normal";

                    let rowClass = "";
                    let statusClass = "";

                    // ================= STATUS CHECK =================
                    // Danger ưu tiên cao nhất
                    // Nếu 1 trong 3 chỉ số nguy hiểm => Danger

                    if (temp >= 40 || dust >= 70 || humid > 70) {

                        status = "Danger";
                        note = "Unsafe Environment";

                        if (temp >= 40) {
                            note += " - Very High Temperature";
                        }

                        if (dust >= 70) {
                            note += " - Very High Dust";
                        }

                        if (humid > 70) {
                            note += " - Very High Humidity";
                        }

                        rowClass = "row-danger";
                        statusClass = "status-danger";
                    }

                    // Warning
                    // Nếu chưa tới Danger nhưng có dấu hiệu bất thường

                    else if (
                        temp >= 35 ||
                        dust >= 50 ||
                        humid < 30 ||
                        humid > 60
                    ) {

                        status = "Warning";
                        note = "Environmental Condition Needs Attention";

                        if (temp >= 35) {
                            note += " - High Temperature";
                        }

                        if (dust >= 50) {
                            note += " - High Dust";
                        }

                        if (humid < 30) {
                            note += " - Low Humidity";
                        }

                        if (humid > 60) {
                            note += " - High Humidity";
                        }

                        rowClass = "row-warning";
                        statusClass = "status-warning";
                    }

                    // Safe

                    else {
                        status = "Safe";
                        note = "Normal";
                        rowClass = "row-safe";
                        statusClass = "status-safe";
                    }

                    tableBody.innerHTML += `
                        <tr class="${rowClass}">
                            <td>${item.timestamp || ""}</td>
                            <td>${temp}°C</td>
                            <td>${humid}%</td>
                            <td>${dust}</td>
                            <td class="${statusClass}">${status}</td>
                            <td>${note}</td>
                        </tr>
                    `;
                });

            console.log("Loaded:", dataList.length, "records");
        });
};