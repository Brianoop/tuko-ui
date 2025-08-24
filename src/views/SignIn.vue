<template>
  <main class="mt-0 main-content main-content-bg">
    <section>
      <div class="page-header min-vh-75">
        <div class="container">
          <div class="row">
            <div class="mx-auto col-xl-4 col-lg-5 col-md-6 d-flex flex-column">
              <div class="mt-8 card card-plain">
                <div class="pb-0 card-header text-start">
                  <h3 class="font-weight-bolder text-success text-gradient">
                    Welcome back
                  </h3>
                  <p class="mb-0">Signin with your email and password</p>
                </div>
                <div class="card-body">
                  <form role="form" class="text-start" @submit.prevent="login">
                    <label>Email</label>
                    <soft-input
                      v-model="email"
                      id="email"
                      type="email"
                      placeholder="Email"
                      name="email"
                    />
                    <label>Password</label>
                    <soft-input
                      id="password"
                      type="password"
                      placeholder="Password"
                      v-model="password"
                      name="password"
                    />
                    
                    <soft-switch id="rememberMe" name="rememberMe" checked>
                      Remember me
                    </soft-switch>

                    <div class="text-center">
                      <soft-button
                        class="my-4 mb-2"
                        variant="gradient"
                        color="success"
                        full-width
                        type="submit"
                      >
                        Sign in
                      </soft-button>
                    </div>
                  </form>
                </div>
                <div class="px-1 pt-0 text-center card-footer px-lg-2">
                  <p class="mx-auto mb-4 text-sm">
                    Don't have an account?
                    <router-link
                      :to="{ name: 'Sign Up' }"
                      class="text-success text-gradient font-weight-bold"
                      >Sign up</router-link
                    >
                  </p>
                </div>
              </div>
            </div>
            <div class="col-md-6">
              <div
                class="top-0 oblique position-absolute h-100 d-md-block d-none me-n8"
              >
                <div
                  class="bg-cover oblique-image position-absolute fixed-top ms-auto h-100 z-index-0 ms-n6"
                  :style="{
                    backgroundImage:
                      'url(' +
                      require('@/assets/img/curved-images/curved9.jpg') +
                      ')',
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
  <app-footer />
</template>

<script>
import Swal from 'sweetalert2';
// import Navbar from "@/examples/PageLayout/Navbar.vue";
import AppFooter from "@/examples/PageLayout/Footer.vue";
import SoftInput from "@/components/SoftInput.vue";
import SoftSwitch from "@/components/SoftSwitch.vue";
import SoftButton from "@/components/SoftButton.vue";
import apiClient from '@/apiClient';
const body = document.getElementsByTagName("body")[0];
import { mapMutations } from "vuex";

export default {
  name: "SignIn",
  components: {
    // Navbar,
    AppFooter,
    SoftInput,
    SoftSwitch,
    SoftButton,
  },
  data() {
    return {
      email: "",
      password: "",
    };
  },
  
  created() {
    this.toggleEveryDisplay();
    this.toggleHideConfig();
    body.classList.remove("bg-gray-100");
    this.checkAuthToken();
  },
  beforeUnmount() {
    this.toggleEveryDisplay();
    this.toggleHideConfig();
    body.classList.add("bg-gray-100");
  },
  methods: {
    ...mapMutations(["toggleEveryDisplay", "toggleHideConfig"]),
    async login() {
      this.email = document.getElementById("email").value;
      this.password = document.getElementById("password").value;

      if (this.password == "" || this.email == "") {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Please fill in all fields!',
        });
        return;
      }

      try {
        const response = await apiClient.post(
          "/login",
          {
            username: this.email, // 'username' maps to 'email' in the backend
            password: this.password,
          },
          {
            headers: {
              "Content-Type": "application/json", // Explicitly set Content-Type for JSON
            },
          }
        );

        if (response.status === 200) {
          const token = response.data.token;
          console.log(response.data);
          
          // Fetch user data with token
          await this.fetchUserData(token);

          localStorage.setItem("authToken", token); // Store token in localStorage
          this.$router.push("/dashboard"); // Navigate to the home page
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Invalid Login',
            text: 'Your credentials are incorrect. Please try again.',
          });
        }
      } catch (error) {
        console.error("Error logging in:", error);
        Swal.fire({
          icon: 'error',
          title: 'Login Failed',
          text: 'There was an error while logging in. Please try again.',
        });
      }
    },
    async fetchUserData(token) {
      try {
        const response = await apiClient.get(
          "/user", 
          {
            headers: {
              "Authorization": `Bearer ${token}`, // Send the token in the Authorization header
            },
          }
        );

        // Check if the response is valid
        if (response.data && response.data.message === "success") {
          const { role, user } = response.data;

         // console.log(user);

          // Store user and role data in localStorage
          localStorage.setItem("userRole", JSON.stringify(role));
          localStorage.setItem("userData", JSON.stringify(user));

         // console.log(user.name);
          
          // Optional: Store additional information if needed
          localStorage.setItem("userRoleId", role.id);
          localStorage.setItem("userRoleName", role.name);
          localStorage.setItem("userId", user.id);
          localStorage.setItem("userName", user.name);
          localStorage.setItem("userEmail", user.email);
          localStorage.setItem("userContact", user.contact);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to retrieve user data.',
        });
      }
    },
    checkAuthToken() {
    const authToken = localStorage.getItem("authToken");

    if (!authToken) {
      // If authToken is not found, redirect to the login page
      this.$router.push("/sign-in");
    }
    else 
    {
      this.$router.push("/dashboard");
    }
  },
  },
};
</script>
