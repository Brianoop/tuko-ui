<template>
    <div class="py-4 container-fluid">
      <div class="table-responsive">
        <h3>Users List</h3>
        <!-- Table for users -->
        <table class="table table-striped">
          <thead>
            <tr style="font-size: .7rem;">
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(user, index) in users"
              :key="user.id"
              style="font-size: .7rem;"
            >
              <td>{{ index + 1 + (pagination.current_page - 1) * pagination.page_size }}</td>
              <td>{{ user.name }}</td>
              <td>{{ user.email }}</td>
              <td>{{ user.contact }}</td>
              <td>
                <button
                  class="btn btn-outline-danger action-btn"
                  :disabled="user.role_id === 2"
                  @click="deleteUser(user)"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
  
        <!-- Pagination -->
        <nav aria-label="Page navigation">
          <ul class="pagination">
            <li
              class="page-item"
              :class="{ disabled: pagination.current_page === 1 }"
            >
              <button class="page-link" @click="fetchUsers(pagination.current_page - 1)">
                Previous
              </button>
            </li>
            <li
              class="page-item"
              v-for="page in totalPages"
              :key="page"
              :class="{ active: page === pagination.current_page }"
            >
              <button class="page-link" @click="fetchUsers(page)">{{ page }}</button>
            </li>
            <li
              class="page-item"
              :class="{ disabled: pagination.current_page === totalPages }"
            >
              <button class="page-link" @click="fetchUsers(pagination.current_page + 1)">
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </template>
  
  <script>
import apiClient from '@/apiClient'; 
  import Swal from "sweetalert2";
  
  export default {
    data() {
      return {
        users: [],
        pagination: {
          current_page: 1,
          page_size: 10,
          total: 0,
        },
        role_id: "", // Hardcoded for listing users by role
      };
    },
    computed: {
      totalPages() {
        return Math.ceil(this.pagination.total / this.pagination.page_size);
      },
    },
    methods: {
      async fetchUsers(page = 1) {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          this.$router.push("/sign-in");
          return;
        }
  
        const headers = {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        };
  
        try {
          const response = await apiClient.get(
            `/list-users-by-role-id?role_id=${this.role_id}&page=${page}`,
            { headers }
          );
  
          if (response.status === 200) {
            this.users = response.data.users;
            this.pagination.current_page = response.data.current_page;
            this.pagination.page_size = response.data.page_size;
            this.pagination.total = response.data.total;
          }
        } catch (error) {
          console.error("Error fetching users:", error);
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: error.response ? error.response.data.message : "An error occurred while fetching users.",
          });
        }
      },
      async deleteUser(user) {
        if (user.role_id === 2) {
          Swal.fire({
            icon: "info",
            title: "Action Restricted",
            text: "Users with role ID 2 cannot be deleted.",
          });
          return;
        }
  
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          this.$router.push("/sign-in");
          return;
        }
  
        const headers = {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        };
  
        const { value: secretCode } = await Swal.fire({
          title: "Enter Secret Code",
          input: "password",
          inputPlaceholder: "Enter the secret code",
          inputAttributes: {
            maxlength: 10,
            autocapitalize: "off",
            autocorrect: "off",
          },
          showCancelButton: true,
          confirmButtonText: "Confirm",
          cancelButtonText: "Cancel",
        });
  
        if (secretCode !== "78524") {
          Swal.fire({
            icon: "error",
            title: "Access Denied",
            text: "The secret code is incorrect.",
          });
          return;
        }
  
        Swal.fire({
          title: "Are you sure?",
          text: "You won't be able to revert this!",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#d33",
          cancelButtonColor: "#3085d6",
          confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
          if (result.isConfirmed) {
            try {
              const response = await apiClient.delete(
                `/delete-user/${user.id}`,
                { headers }
              );
  
              if (response.status === 200) {
                Swal.fire("Deleted!", "The user has been deleted.", "success");
                this.fetchUsers(this.pagination.current_page);
              }
            } catch (error) {
              console.error("Error deleting user:", error);
              Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error.response ? error.response.data.message : "An error occurred while deleting the user.",
              });
            }
          }
        });
      },
    },
    created() {
      this.fetchUsers();
    },
  };
  </script>
  
  <style scoped>
  .action-btn {
    height: 1.8rem;
    width: 6rem;
    font-size: 0.6rem !important;
  }
  </style>
  