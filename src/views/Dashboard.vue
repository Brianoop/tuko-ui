<template>
  <div class="py-4 container-fluid">
    <div class="container">
      <h1>Welcome, {{ userData.name }}!</h1> <!-- Display stored user name -->
      <p>{{ userData.email }} is your email address.</p> <!-- Display email -->
    </div>
    <div class="container" v-if="userData.role_id === 2">
      <div class="row">
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="Past 1 Hour"  :value="`Ugx ${statistics.lastHour}`" :icon="{
            component: 'ni ni-money-coins',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="Past 3 Hours" :value="`Ugx ${statistics.lastThreeHours}`" :icon="{
            component: ' ni ni-world',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="Past 6 Hours" :value="`Ugx ${statistics.lastSixHours}`" :icon="{
            component: 'ni ni-paper-diploma',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0">
          <mini-statistics-card title="Past 12 Hours" :value="`Ugx ${statistics.lastTwelveHours}`" :icon="{
            component: 'ni ni-cart',
            background: iconBackground,
          }" direction-reverse />
        </div>
      </div>

      <div class="row">
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="Today" :value="`Ugx ${statistics.today}`" :icon="{
            component: 'ni ni-money-coins',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="Yesterday" :value="`Ugx ${statistics.yesterday}`" :icon="{
            component: ' ni ni-world',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="This Week" :value="`Ugx ${statistics.thisWeek}`" :icon="{
            component: 'ni ni-paper-diploma',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0">
          <mini-statistics-card title="Last Week" :value="`Ugx ${statistics.lastWeek}`" :icon="{
            component: 'ni ni-cart',
            background: iconBackground,
          }" direction-reverse />
        </div>
      </div>

      <div class="row">
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="This Month" :value="`Ugx ${statistics.thisMonth}`" :icon="{
            component: 'ni ni-money-coins',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="Last Month" :value="`Ugx ${statistics.lastMonth}`" :icon="{
            component: ' ni ni-world',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0 mb-4">
          <mini-statistics-card title="This Year" :value="`Ugx ${statistics.thisYear}`" :icon="{
            component: 'ni ni-paper-diploma',
            background: iconBackground,
          }" direction-reverse />
        </div>
        <div class="col-xl-3 col-sm-6 mb-xl-0">
          <mini-statistics-card title="Last Year" :value="`Ugx ${statistics.lastYear}`" :icon="{
            component: 'ni ni-cart',
            background: iconBackground,
          }" direction-reverse />
        </div>
      </div>
    </div>

    <div class="container" v-if="userData.role_id === 4 && hasSession">
      <!-- <p>Target Amount: {{ sessionData.target_amount }}</p> -->
      <p>From: {{ formatDate(sessionData.scheduled_start_time) }} </p>
      <p>To: {{ formatDate(sessionData.scheduled_ended_time) }} </p>
      <!-- <p>Collected: {{ collectedRevenue }}</p> -->
    </div>

    <div class="container" v-if="userData.role_id === 4 && hasSession">
      <!--- Only display the revenue chart if a presenter is logged in -->
      <TargetComponent id="progressChart" title="Revenue Collection" description="Revenue Collected from this session."
         :key="componentKey"
        :chart="{
      labels: ['Collected', 'Remaining'],
      datasets: [
        {
          label: 'Collection Target Status',
          data: [progressPercentage, remainingPercentage],
          backgroundColor: ['#2196F3', '#FFC107'], // Blue and Yellow
        },
      ],
    }" />
    </div>

    

    <div class="container alert-info text-light p-3 mb-6" v-if="userData.role_id === 4 && !hasSession">
        <h4>Hello, it seems like your session is timed out or has not been created. Contact your systems administrator to create a session.</h4>
    </div>
  </div>
</template>
<script>
//imports for pie chart

// end of imports for pie chart
import MiniStatisticsCard from "@/examples/Cards/MiniStatisticsCard.vue";


import {
  faHandPointer,
  faUsers,
  faCreditCard,
  faScrewdriverWrench,
} from "@fortawesome/free-solid-svg-icons";
import apiClient from '@/apiClient'; 

import TargetComponent from "@/examples/Charts/TargetChart.vue";
//import Swal from 'sweetalert2';
import { ref } from 'vue';
const componentKey = ref(0);

export default {
  name: "dashboard-default",
  setup() {
    return {
      componentKey,
    };
  },
  data() {
    return {
      iconBackground: "bg-gradient-success",
      faCreditCard,
      faScrewdriverWrench,
      faUsers,
      faHandPointer,
      // Statistics variables
      statistics: {
        lastHour: 0,
        lastThreeHours: 0,
        lastSixHours: 0,
        lastTwelveHours: 0,
        today: 0,
        yesterday: 0,
        thisWeek: 0,
        lastWeek: 0,
        thisMonth: 0,
        lastMonth: 0,
        thisYear: 0,
        lastYear: 0,
        pastThreeMonths: 0,
        pastSixMonths: 0,
      },
      userData: {},
      sessionData: {},
      hasSession: false,
      collectedRevenue: 0,
      targetAmount: 0,
      progressPercentage: 0,
      remainingPercentage: 100,
    };
  },
  components: {
    MiniStatisticsCard,
    TargetComponent,
    // Additional components can be added here
  },
  created() {
    this.checkAuthToken();
    this.loadUserData();

    if (this.userData.role_id === 2) {
      this.loadStatistics(); // Only call loadStatistics if the user is a presenter and has a session
    }
    
    if(this.userData.role_id === 4) {
      this.checkLastActiveSession();
    }

    if(this.hasSession) {
      const startDate = this.formatDateClean(this.sessionData.scheduled_start_time);
      const endDate = this.formatDateClean(this.sessionData.scheduled_ended_time);
      
      console.log("Start date: " + startDate);
      console.log("End date: " + endDate);

      this.fetchRevenueData(startDate, endDate);
    }
  },
  methods: {
    forceRerender() {
      this.componentKey += 1;
    },
    // Load user data from local storage
    loadUserData() {
      const storedUserData = JSON.parse(localStorage.getItem("userData"));
      this.userName = localStorage.getItem("userName");
      if (storedUserData) {
        this.userData = storedUserData;
      } else {
        console.error("User data not found in localStorage");
      }
    },
    formatDate(dateString) {
      const date = new Date(dateString);
      const yy = date.getFullYear().toString().slice(-2);
      const mm = (date.getMonth() + 1).toString().padStart(2, "0");
      const dd = date.getDate().toString().padStart(2, "0");
      const h = date.getHours().toString().padStart(2, "0");
      const m = date.getMinutes().toString().padStart(2, "0");
      return `${yy}-${mm}-${dd} ${h}:${m}`;
    },
    formatDateClean(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        const hours = d.getHours().toString().padStart(2, '0');
        const minutes = d.getMinutes().toString().padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}`;
    },
    // Check for authentication token
    checkAuthToken() {
      const authToken = localStorage.getItem("authToken");

      if (!authToken) {
        this.$router.push("/sign-in");
      } else {
        this.$router.push("/dashboard");
      }
    },
    async checkLastActiveSession() {
    console.log("🔍 Checking last active session...\n");
    const authToken = localStorage.getItem("authToken");
    const userId = this.userData.id; // Assuming user data has an ID field

    if (!userId) {
        console.error("User ID is missing.");
        return;
    }

    try {
        const response = await apiClient.get(
            `/sessions/last-active-session/${userId}`,
            {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${authToken}`,
                },
            }
        );

        const data = response.data;
        if (data.status === true) {
            this.hasSession = true; // Update the session existence flag
            this.sessionData = data.session;
            this.targetAmount = data.session.target_amount;
            // SweetAlert notification for found session
            // Swal.fire({
            //   icon: "info",
            //   title: "Active Session Found",
            //   text: `Session ID: ${data.session.id}\nDescription: ${data.session.description}\nScheduled Start: ${data.session.scheduled_start_time}`,
            // });
        } else {
            this.hasSession = false;
            // SweetAlert notification for no session
            // Swal.fire({
            //   icon: "info",
            //   title: "No Active Session",
            //   text: "No active session was found for this user.",
            // });
        }
    } catch (error) {
        console.error("Error checking last active session:", error);
        // Optionally, show an error notification using Swal.fire
    }
},

    async fetchRevenueData(startDate, endDate) {
      const authToken = localStorage.getItem("authToken");

      try {
        const response = await apiClient.get('/statistics/sum-session-based-revenue', {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          params: {
            start_date: startDate,
            end_date: endDate,
          },
        });

        // Check if response data is valid and assign it
        if (response.status === 200) {
         // console.log(response.data);
          this.collectedRevenue = response.data.total_revenue || 0;
        
          var perc = this.targetAmount > 0 ? (this.collectedRevenue / this.targetAmount) * 100 : 0;
         // console.log("Collected: " + perc);
         // console.log("Remaining: " + (100 - perc));
          this.progressPercentage = perc;
          this.remainingPercentage = (100 - perc);

          this.forceRerender();
        
        } else {
          console.error("Failed to fetch revenue data:", response.statusText);
        }
      } catch (error) {
        console.error("Error fetching revenue data:", error);
      }
    },
    // Fetch statistics from the server
    async loadStatistics() {
    console.log("😎 Loading statistics\n");
    const authToken = localStorage.getItem("authToken");
    const endpoints = {
        lastHour: "/revenue-count-last-hour",
        lastThreeHours: "/revenue-count-last-three-hours",

        lastSixHours: "/revenue-count-last-six-hours",
        lastTwelveHours: "/revenue-count-last-twelve-hours",

        today: "/revenue-count-today",
        yesterday: "/revenue-count-yesterday",

        thisWeek: "/revenue-count-this-week",
        lastWeek: "/revenue-count-last-week",

        thisMonth: "/revenue-count-this-month",
        lastMonth: "/revenue-count-last-month",

        thisYear: "/revenue-count-this-year",
        lastYear: "/revenue-count-last-year",

        pastThreeMonths: "/revenue-count-past-three-months",
        pastSixMonths: "/revenue-count-past-six-months",
    };

    try {
        // Iterate through endpoints and fetch each statistic
        for (const [key, endpoint] of Object.entries(endpoints)) {
            const response = await apiClient.get(
                `/statistics${endpoint}`,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${authToken}`,
                    },
                }
            );

            this.statistics[key] = response.data.sum || 0; // Update the statistics variable
        }
    } catch (error) {
        console.error("Error fetching statistics:", error);
    }
}

  },
  computed: {
  
},
  mounted() {
    // Set interval to call loadStatistics every 1 minute (60000 milliseconds)
    this.statisticsInterval = setInterval(() => {
      this.loadStatistics();
    }, 60000);

    // Optionally, call it once immediately after mounting
    this.loadStatistics();

    this.checkSessionInterval = setInterval(() => {
      if(this.userData.role_id == 4)
      {
        this.checkLastActiveSession();
      }
    }, 10000);

    this.revenueCollectedInterval = setInterval(() => {
      if(this.hasSession) {
      const startDate = this.formatDateClean(this.sessionData.scheduled_start_time);
      const endDate = this.formatDateClean(this.sessionData.scheduled_ended_time);
      
      console.log("Start date: " + startDate);
      console.log("End date: " + endDate);
      this.fetchRevenueData(startDate, endDate);
    }
    }, 10000);


  },
  beforeUnmount() {
    // Clear the interval when the component is destroyed
    clearInterval(this.statisticsInterval);
    clearInterval(this.checkSessionInterval);
    clearInterval(this.revenueCollectedInterval);
  },
  watch: {
  collectedRevenue(newValue) {
    console.log("Collected revenue updated:", newValue);
  },
  targetAmount(newValue) {
    console.log("Target amount updated:", newValue);
  }
}
};

</script>
