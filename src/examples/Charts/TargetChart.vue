<template>
    <div class="p-3 pb-0 card-header">
      <h6>{{ title }}</h6>
      <!-- eslint-disable vue/no-v-html -->
      <p v-if="description" class="text-sm" v-html="description" />
    </div>
    <div class="p-3 card-body">
      <div class="chart">
        <canvas :id="id" class="chart-canvas" :height="height"></canvas>
      </div>
    </div>
  </template>
  
  <script>
  import Chart from "chart.js/auto";
  
  export default {
    name: "TargetComponent",
    props: {
      id: {
        type: String,
        required: true,
      },
      height: {
        type: String,
        default: "300",
      },
      title: {
        type: String,
        default: "Progress Overview",
      },
      description: {
        type: String,
        default: "A visual representation of the collected and remaining percentages.",
      },
      chart: {
        type: Object,
        default: () => ({
          labels: ["Collected", "Remaining"],
          datasets: [
            {
              label: "Progress",
              data: [30, 70], // Default data
              backgroundColor: ["#4CAF50", "#BDBDBD"], // Green and grey
            },
          ],
        }),
      },
    },
  
    mounted() {
      console.log("\n🎶Chart data received:", this.chart);
      const ctx = document.getElementById(this.id).getContext("2d");
  
      // Destroy existing chart instance if any
      const chartStatus = Chart.getChart(this.id);
      if (chartStatus) {
        chartStatus.destroy();
      }
  
      new Chart(ctx, {
        type: "pie", // Pie chart type
        data: {
          labels: this.chart.labels,
          datasets: [
            {
              label: this.chart.datasets[0].label,
              data: this.chart.datasets[0].data,
              backgroundColor: this.chart.datasets[0].backgroundColor,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true, // Display legend
              position: "top",
            },
            tooltip: {
              callbacks: {
                label: (tooltipItem) => {
                  const label = tooltipItem.label || "";
                  const value = tooltipItem.raw || 0;
                  return `${label}: ${value}%`;
                },
              },
            },
          },
        },
      });
    },
  };
  </script>
  