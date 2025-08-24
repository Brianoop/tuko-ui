<template>
    <div class="py-4 container-fluid">
      <div class="row">
        <div class="col-12">
          <h3>Create User</h3>
          <form @submit.prevent="submitForm">
            <div class="form-group">
                <div class="form-group">
              <label for="role">Role</label>
              <select 
                v-model="userData.role_id" 
                class="form-control" 
                id="role" 
                required
              >
                <option v-for="role in roles" :key="role.id" :value="role.id">
                  {{ role.name }}
                </option>
              </select>
            </div>
              <label for="name">Name</label>
              <input 
                v-model="userData.name" 
                type="text" 
                class="form-control" 
                id="name" 
                placeholder="Enter name" 
                required
              />
            </div>
            
            <div class="form-group">
              <label for="email">Email</label>
              <input 
                v-model="userData.email" 
                type="email" 
                class="form-control" 
                id="email" 
                placeholder="Enter email" 
                required
              />
            </div>
            
            <div class="form-group">
              <label for="contact">Contact</label>
              <input 
                v-model="userData.contact" 
                type="text" 
                class="form-control" 
                id="contact" 
                placeholder="Enter contact number" 
                required
              />
            </div>
            
            <div class="form-group">
              <label for="password">Password</label>
              <input 
                v-model="userData.password" 
                type="password" 
                class="form-control" 
                id="password" 
                placeholder="Enter password" 
                required
              />
            </div>
            
          
  
            <button type="submit" class="btn btn-primary">Create User</button>
          </form>
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import Swal from 'sweetalert2';
  import apiClient from '@/apiClient'; 
  
  export default {
    name: "CreateUser",
    data() {
      return {
        userData: {
          name: "",
          email: "",
          contact: "",
          password: "",
          role_id: "",  // Role will be selected dynamically
        },
        roles: [], // Will hold the fetched roles
      };
    },
    methods: {
      // Fetch roles from the API on component mount
      async fetchRoles() {
        try {
            const authToken = localStorage.getItem("authToken");
          const response = await apiClient.get("/admin/list-roles",{
                headers: {
                    "Authorization": `Bearer ${authToken}`,
                    "Content-Type": "application/json",
                }
            });
          if (response.status === 200) {
            this.roles = response.data.roles;
            // Optionally, set a default role if needed (e.g., set the first role by default)
            if (this.roles.length > 0) {
              this.userData.role_id = `${this.roles[0].id}`
            }
          }
        } catch (error) {
          console.error("Error fetching roles:", error);
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Failed to load roles.",
          });
        }
      },
  
      // Submit form data to the server
      async submitForm() {
        const authToken = localStorage.getItem("authToken");
  
        if (!authToken) {
          this.$router.push("/sign-in");
          return;
        }
  
        const headers = {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        };

        const role_id = String(this.userData.role_id);

        const userDataForSubmission = {
        ...this.userData,
        role_id: role_id
      
      };

      console.log(userDataForSubmission);
  
        try {
          const response = await apiClient.post(
            "/create-user",
            userDataForSubmission,
            { headers }
          );
  
          // Handle success
          if (response.status === 200) {
            Swal.fire({
              icon: "success",
              title: "User Created!",
              text: "The user was successfully created.",
            });
            this.resetForm(); // Optionally reset the form after success
          }
        } catch (error) {
          // Handle error
          console.error("Error creating user:", error);
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: error.response ? error.response.data.message : "An error occurred while creating the user.",
          });
        }
      },
  
      // Reset form fields after submission
      resetForm() {
        this.userData = {
          name: "",
          email: "",
          contact: "",
          password: "",
          role_id: null,
        };
      }
    },
  
    // Fetch roles when the component is mounted
    mounted() {
      this.fetchRoles();
    }
  };
  </script>
  
  <style scoped>
  /* Add any styles for the component here */
  </style>
  