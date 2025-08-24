<template>
    <div class="py-4 container-fluid">
        <div class="container">
            <h2>Session Draws</h2>
            <button class="btn btn-primary mb-3" @click="createDraw">Create New Draw</button>
            <div v-if="draws.length > 0">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Phone</th>
                            <th>Payment Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(draw, index) in draws" :key="draw.id">
                            <td>{{ index + 1 }}</td>
                            <td>{{ draw.phone }}</td>
                            <td>
                                <span class="badge" :class="draw.payment_status == 'success' ? 'badge-success' : 'badge-secondary'">
                                    {{ draw.payment_status }}
                                </span>
                            </td>
                            <td>
                                <button class="btn btn-info btn-sm m-2" @click="payDraw(draw.id)" :disabled="draw.payment_status == 'success'">
                                    Pay Winner
                                </button>
                                <button class="btn btn-outline-danger btn-sm m-2" @click="deleteDraw(draw.id)" disabled>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div v-else>
                <p>No draws found for this session.</p>
            </div>
        </div>
    </div>
</template>

<script>
import Swal from "sweetalert2";
import apiClient from "@/apiClient"; // Replace with your API client

export default {
    name: "Draws",
    data() {
        return {
            draws: [],
            sessionData: {},
            sessionId: 0,
            hasSession: false,
            userData: {},
        };
    },
    methods: {
        loadUserData() {
            const storedUserData = JSON.parse(localStorage.getItem("userData"));
            this.userName = localStorage.getItem("userName");
            if (storedUserData) {
                this.userData = storedUserData;
            } else {
                console.error("User data not found in localStorage");
            }
        },
        checkAuthToken() {
            const authToken = localStorage.getItem("authToken");

            if (!authToken) {
                this.$router.push("/sign-in");
            } else {
                this.$router.push("/draws");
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

                //console.log(data);
                if (data.status === true) {
                    this.hasSession = true; // Update the session existence flag
                    this.sessionData = data.session;
                    this.targetAmount = data.session.target_amount;
                    this.sessionId = data.session.id;

                   // console.log(`Session ID: ${this.sessionData.id}`)

                } else {
                    this.hasSession = false;

                }
            } catch (error) {
                console.error("Error checking last active session:", error);
                // Optionally, show an error notification using Swal.fire
            }
        },
        async fetchDraws() {
            try {
                const authToken = localStorage.getItem("authToken");
                console.log(`Session ID: ${this.sessionId}`);
                console.log(`Authentication token: ${authToken}`);
                const response = await apiClient.get(`/draws/get-draws-by-session/${this.sessionId}`,
                {
                    headers: {
                         "Content-Type": "application/json",
                         Authorization: `Bearer ${authToken}`,
                    },
                    
                });

              // Swal.fire("Notice!", response.data.message, "info");

                if(response.data.status)
                {
                    this.draws = response.data.draws;
                }

                
            } catch (error) {
                console.error("Error fetching draws:", error);
            }
        },
        async deleteDraw(drawId) {
            const confirmation = await Swal.fire({
                title: "Are you sure?",
                text: "You won't be able to revert this!",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Yes, delete it!",
                cancelButtonText: "Cancel",
            });

            if (confirmation.isConfirmed) {
                try {
                    const authToken = localStorage.getItem("authToken");
                    await apiClient.delete(`/draws/delete-draw/${drawId}`, {
                        headers: {
                            Authorization: `Bearer ${authToken}`,
                        },
                    });
                    this.draws = this.draws.filter((draw) => draw.id !== drawId);
                    Swal.fire("Deleted!", "The draw has been deleted.", "success");
                } catch (error) {
                    console.error("Error deleting draw:", error);
                    Swal.fire("Error", "Failed to delete the draw.", "error");
                }
            }
        },
       async createDraw() {

        const userId = this.userData.id; // Assuming user data has an ID field

        if (!userId) {
            console.error("User ID is missing.");
            return;
        }

            Swal.fire({
                title: "Create New Draw",
                showCancelButton: true,
                confirmButtonText: "Create",
            }).then(async () => {
                if (userId && this.sessionId !== 0) {
                    try {
                        const authToken = localStorage.getItem("authToken");
                        const body = { 
                                "presenter_id": userId, 
                                "session_id": this.sessionId, 
                             };
                        console.log(body);
                        const response = await apiClient.post(
                            "/draws/create-draw",
                            body,
                            {
                                headers: {
                                    "Content-Type": "application/json",
                                    Authorization: `Bearer ${authToken}`,
                                },
                            }
                        );
                        
                        if(response.data.status)
                        {
                            Swal.fire("Success", response.data.message, "success");
                            this.draws.push(response.data.draw);
                        }
                        else 
                        {
                            Swal.fire("Error", response.data.message, "error");
                        }

                        console.log(response);
                        

                        
                    } catch (error) {
                        console.error("Error creating draw:", error);
                        Swal.fire("Error", "Failed to create the draw.", "error");
                    }
                }
            });
        },
       async payDraw(drawId) {
            console.log(drawId);
            if (!drawId) {
            console.error("Draw ID is missing.");
            return;
        }

            Swal.fire({
                title: "Pay this phone number?",
                showCancelButton: true,
                confirmButtonText: "Pay Now",
            }).then(async () => {
                if (drawId && this.sessionId !== 0) {
                    try {
                        const authToken = localStorage.getItem("authToken");
                        const body = { 
                                "draw_id": drawId, 
                             };
                        console.log(body);
                        const response = await apiClient.post(
                            "/draws/pay-draw-phone",
                            body,
                            {
                                headers: {
                                    "Content-Type": "application/json",
                                    Authorization: `Bearer ${authToken}`,
                                },
                            }
                        );
                        
                        if(response.data.status)
                        {
                            Swal.fire("Success", response.data.message, "success");
                            this.draws.push(response.data.draw);
                        }
                        else 
                        {
                            Swal.fire("Error", response.data.message, "error");
                        }

                        console.log(response);
                        

                        
                    } catch (error) {
                        console.error("Error making payment.", error);
                        Swal.fire("Error", "Failed to make the payment.", "error");
                    }
                }
            });

       }
    },
    created() {
        this.checkAuthToken();
        this.loadUserData();
        this.checkLastActiveSession().then(() =>{
            if(this.sessionId !== 0)
                {
                    this.fetchDraws();
                }
                else 
                {
                    Swal.fire("Notice!", "No active session found!", "info");
                }
             
        });
       
    },

    mounted(){
        this.drawsInterval = setInterval(() => {
        this.fetchDraws();
    }, 10000);

    }, 
    beforeUnmount() {
    // Clear the interval when the component is destroyed
    clearInterval( this.drawsInterval);
  },
};
</script>

<style>
.badge-success {
    background-color: #28a745;
    color: white;
}

.badge-secondary {
    background-color: #6c757d;
    color: white;
}
</style>