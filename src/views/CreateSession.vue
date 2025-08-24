<template>
  <div class="py-4 container-fluid">
    <div class="row">
      <div class="col-12">
        <h3>Create Session</h3>
        <form @submit.prevent="submitForm">
          <div class="form-group">
            <!-- Presenter Selection Dropdown -->
            <label for="presenter_id">Select Presenter</label>
            <select 
              v-model="sessionData.presenter_id" 
              class="form-control" 
              id="presenter_id" 
              required
            >
              <option v-for="user in users" :key="user.id" :value="user.id">
                {{ user.name }} ({{ user.email }})
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <input 
              v-model="sessionData.description" 
              type="text" 
              class="form-control" 
              id="description" 
              placeholder="Enter description" 
              required
            />
          </div>

          <div class="form-group">
            <label for="target_amount">Target Amount</label>
            <input 
              v-model="sessionData.target_amount" 
              type="number" 
              class="form-control" 
              id="target_amount" 
              placeholder="Enter target amount" 
              required
            />
          </div>

          <div class="form-group">
            <label for="number_of_draws">Number of Draws</label>
            <input 
              v-model="sessionData.number_of_draws" 
              type="number" 
              class="form-control" 
              id="number_of_draws" 
              placeholder="Enter number of draws" 
              required
            />
          </div>

          <div class="form-group">
            <label for="win_amount">Win Amount Per Draw</label>
            <input 
              v-model="sessionData.win_amount" 
              type="number" 
              class="form-control" 
              id="win_amount" 
              placeholder="Enter win amount" 
              required
            />
          </div>

          <div class="form-group">
            <label for="scheduled_start_time">Scheduled Start Time</label>
            <input 
              v-model="sessionData.scheduled_start_time" 
              type="datetime-local" 
              class="form-control" 
              id="scheduled_start_time" 
              required
            />
          </div>

          <div class="form-group">
            <label for="scheduled_ended_time">Scheduled End Time</label>
            <input 
              v-model="sessionData.scheduled_ended_time" 
              type="datetime-local" 
              class="form-control" 
              id="scheduled_ended_time" 
              required
            />
          </div>

          <button type="submit" class="btn btn-primary">Create Session</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import Swal from 'sweetalert2';
import apiClient from '@/apiClient'; 

export default {
  name: "CreateSession",
  data() {
    return {
      iconBackground: "bg-gradient-success",
      // Session data variables
      sessionData: {
        presenter_id: null, // Will be set on user selection
        description: "",
        target_amount: 0,
        win_amount: 20000,
        number_of_draws: 2,
        scheduled_start_time: "", // Default will be current time
        scheduled_ended_time: "", // Default will be 24 hours after start time
        start_time: "" // Default will be current time
      },
      users: [] // List of users fetched from API
    };
  },
  created() {
    this.checkAuthToken();
    this.loadUsers(); // Fetch users when component is created
    this.setDefaultTimes();
  },
  methods: {
    // Load user data from API based on role_id
    async loadUsers() {
      try {
        const authToken = localStorage.getItem("authToken");
      
        const response = await apiClient.get("/list-users-by-role-id?role_id=4",{
                headers: {
                    "Authorization": `Bearer ${authToken}`,
                    "Content-Type": "application/json",
                }
            });

        if (response.status === 200) {
          this.users = response.data.users; // Populate users list
          if (this.users.length > 0) {
            // Optionally, select the first user as default presenter
            this.sessionData.presenter_id = this.users[0].id;
          }
        }
      } catch (error) {
        console.error("Error fetching users:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to load users for presenter selection."
        });
      }
    },

    // Set default start and end times
    setDefaultTimes() {
      const currentTime = new Date();
      const endTime = new Date(currentTime.getTime() + 24 * 60 * 60 * 1000); // 24 hours after the start time

      // Keep times in local format (without conversion to UTC)
      this.sessionData.scheduled_start_time = currentTime.toISOString().slice(0, 16); // Without seconds and milliseconds
      this.sessionData.scheduled_ended_time = endTime.toISOString().slice(0, 16); // Without seconds and milliseconds
      this.sessionData.start_time = currentTime.toISOString().slice(0, 16); // Without seconds and milliseconds
    },

    // Watcher for when presenter is selected
    watchPresenter() {
      const selectedUser = this.users.find(user => user.id === this.sessionData.presenter_id);
      if (selectedUser) {
        this.sessionData.description = `${selectedUser.name}, ${selectedUser.email} will be running the show`; // Update description dynamically
      }
    },

    // Check for authentication token
    checkAuthToken() {
      const authToken = localStorage.getItem("authToken");

      if (!authToken) {
        this.$router.push("/sign-in");
      }
    },

    // Submit form data to the server
    async submitForm() {
      const authToken = localStorage.getItem("authToken");
      const headers = {
        Authorization: `Bearer ${authToken}`,
        "Content-Type": "application/json",
      };

      // Convert scheduled times to UTC before sending to the server
      const utcStartTime = new Date(this.sessionData.scheduled_start_time).toISOString();
      const utcEndTime = new Date(this.sessionData.scheduled_ended_time).toISOString();

      // Update sessionData with UTC values for submission
      const sessionDataForSubmission = {
        ...this.sessionData,
        scheduled_start_time: utcStartTime,
        scheduled_ended_time: utcEndTime
      };

      console.log(sessionDataForSubmission);

      try {
        const response = await apiClient.post(
          "/sessions/create-session",
          sessionDataForSubmission,
          { headers }
        );

        // Handle success
        if (response.status === 200) {
          Swal.fire({
            icon: "success",
            title: "Session Created!",
            text: "The session was successfully created.",
          });
        }
      } catch (error) {
        // Handle error
        console.error("Error creating session:", error);
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: error.response ? error.response.data.message : "An error occurred while creating the session.",
        });
      }
    },
  },

  watch: {
    'sessionData.presenter_id': 'watchPresenter', // Watch for changes in the presenter selection
  }
};
</script>

<style scoped>
/* Add any styles for the component here */
</style>
