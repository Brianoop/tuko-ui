<template>
    <div class="py-4 container-fluid">

        <div class="table-responsive">
            <h4>Sessions</h4>
            <table class="table table-bordered table-striped m-1 pl-3">
                <thead>
                    <tr style="font-size: .8rem;">
                        <th>ID</th>
                        <th>Description</th>
                        <th>Target Amount</th>
                        <th>Draws</th>
                        <th>Amount / Draw</th>
                        <th>Scheduled Start Time</th>
                        <th>Scheduled End Time</th>
                        <th>Status</th> <!-- Added the Status column -->
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr style="font-size: .7rem;" v-for="session in sessions" :key="session.id">
                        <td>{{ session.id }}</td>
                        <td>{{ session.description }}</td>
                        <td>{{ session.target_amount }}</td>
                        <td>{{ session.number_of_draws }}</td>
                        <td>{{ session.win_amount }}</td>
                        <td>{{ formatDate(session.scheduled_start_time) }}</td>
                        <td>{{ formatDate(session.scheduled_ended_time) }}</td>

                        <!-- Status Column -->
                        <td v-if="new Date(session.scheduled_ended_time) < new Date()">
                            <span class="badge bg-danger">Expired</span> <!-- Red for Expired -->
                        </td>
                        <td v-else>
                            <span class="badge bg-success">Running</span> <!-- Green for Running -->
                        </td>

                        <!-- Actions Column -->
                        <td>
                            <button @click="editSession(session)"
                                class="btn btn-sm btn-outline-warning action-btn">Edit</button>
                            &nbsp;
                            <button @click="deleteSession(session.id)"
                                class="btn btn-sm btn-outline-danger action-btn">Delete</button>
                        </td>
                    </tr>
                </tbody>
            </table>

        </div>


        <div class="modal fade " tabindex="-1" role="dialog" :class="{ show: showModal }" v-if="showModal">
            <div class="modal-dialog modal-dialog-centered" role="document">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Edit Session</h5>
                        <button type="button" class="close" @click="closeModal" aria-label="Close">
                            <span aria-hidden="true">&times;</span>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form @submit.prevent="updateSession">
                            <div class="form-group">
                                <label for="description">Description</label>
                                <input type="text" v-model="selectedSession.description" class="form-control"
                                    id="description" required>
                            </div>
                            <div class="form-group">
                                <label for="target_amount">Target Amount</label>
                                <input type="number" v-model="selectedSession.target_amount" class="form-control"
                                    id="target_amount" required>
                            </div>

                            <div class="form-group">
                                <label for="number_of_draws">Number of Draws</label>
                                <input type="number" v-model="selectedSession.number_of_draws" class="form-control"
                                    id="number_of_draws" required>
                            </div>

                            <div class="form-group">
                                <label for="win_amount">Win Amount</label>
                                <input type="number" v-model="selectedSession.win_amount" class="form-control"
                                    id="win_amount" required>
                            </div>

                            <div class="form-group">
                                <label for="scheduled_start_time">Scheduled Start Time</label>
                                <input type="datetime-local" v-model="selectedSession.scheduled_start_time"
                                    class="form-control" id="scheduled_start_time" required>
                            </div>
                            <div class="form-group">
                                <label for="scheduled_ended_time">Scheduled End Time</label>
                                <input type="datetime-local" v-model="selectedSession.scheduled_ended_time"
                                    class="form-control" id="scheduled_ended_time" required>
                            </div>
                            <button type="submit" class="btn btn-primary">Update Session</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>



    </div>
</template>
<script>

import Swal from 'sweetalert2';
import apiClient from '@/apiClient';

export default {
    name: "Sessions",
    data() {
        return {
            iconBackground: "bg-gradient-success",
            sessions: [],
            showModal: false,
            selectedSession: {
                id: null,
                description: "",
                target_amount: "",
                scheduled_start_time: "",
                scheduled_ended_time: "",
            },
        };
    },
    created() {
        this.checkAuthToken();
        this.loadUserData();
        this.fetchSessions();
    },
    methods: {
        // Load user data from local storage
        loadUserData() {
            const storedUserData = JSON.parse(localStorage.getItem("userData"));
            if (storedUserData) {
                this.userName = storedUserData.name;
            } else {
                console.error("User data not found in localStorage");
            }
        },
        // Check for authentication token
        checkAuthToken() {
            const authToken = localStorage.getItem("authToken");

            if (!authToken) {
                this.$router.push("/sign-in");
            }
        },
        // Fetch all sessions from the server
        fetchSessions() {
            const authToken = localStorage.getItem("authToken");

            apiClient.get("/sessions/list-all-sessions", {
                headers: {
                    "Authorization": `Bearer ${authToken}`,
                },
            })
                .then((response) => {
                    if (response.data.sessions) {
                        this.sessions = response.data.sessions;
                    }
                })
                .catch((error) => {
                    console.error("Error fetching sessions:", error);
                });
        },

        // Format date to a more readable format
        formatDate(dateString) {
            return new Date(dateString).toLocaleString();
        },
        // Show edit form with selected session data
        editSession(session) {
            this.selectedSession = { ...session }; // Make a copy of the session
            console.log(this.selectedSession);
            this.showModal = true;
            console.log("showModal set to:", this.showModal);
        },
        // Close the modal
        closeModal() {
            this.showModal = false;
        },
        // Submit the updated session to the server
        updateSession() {
            const authToken = localStorage.getItem("authToken");

            apiClient.put(`/sessions/update-session/${this.selectedSession.id}`,
                this.selectedSession,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        "Authorization": `Bearer ${authToken}`,
                    },
                }
            )
                .then((response) => {
                    const data = response.data;
                    if (data.message) {
                        Swal.fire({
                            icon: 'success',
                            title: 'Session Updated',
                            text: data.message,
                        });
                        this.fetchSessions(); // Refresh sessions list
                        this.closeModal(); // Close the modal
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: data.error || 'Something went wrong',
                        });
                    }
                })
                .catch((error) => {
                    console.error("Error updating session:", error);
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: 'Failed to update session',
                    });
                });
        },

        // Delete session from the server
        deleteSession(sessionId) {
            const authToken = localStorage.getItem("authToken");

            Swal.fire({
                title: 'Are you sure?',
                text: "This action cannot be undone",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Yes, delete it!',
            }).then((result) => {
                if (result.isConfirmed) {
                    apiClient.delete(`/sessions/delete-session/${sessionId}`, {
                        headers: {
                            'Authorization': `Bearer ${authToken}`,
                        },
                    })
                        .then((response) => {
                            const data = response.data;
                            if (data.message) {
                                Swal.fire({
                                    icon: 'success',
                                    title: 'Session Deleted',
                                    text: data.message,
                                });
                                this.fetchSessions(); // Refresh sessions list
                            } else {
                                Swal.fire({
                                    icon: 'error',
                                    title: 'Error',
                                    text: data.error || 'Something went wrong',
                                });
                            }
                        })
                        .catch((error) => {
                            console.error("Error deleting session:", error);
                            Swal.fire({
                                icon: 'error',
                                title: 'Error',
                                text: 'Failed to delete session',
                            });
                        });
                }
            });
        },

    },
};
</script>

<style scoped>
.action-btn {
    height: 1.8rem;
    width: 6rem;
    font-size: .6rem !important;
}
</style>