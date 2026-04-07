import axios from "axios"
import { createAuthSlice } from "../creator.js"
import { toast } from "react-hot-toast";

const authBaseURL = "http://127.0.0.1:8080/auth"


const initialState = {

    user: {},
    allUsers: [],
    singleUser: {},

    socketConnection: null,
    onlineUser: [],

    // CHATROOM
    inChatRoomJustChatting: [],

    withCredentials: false,
    isAuth: false,
    isLogin: false,
    loginModalMessage: false,

    successMessage: "",
    errorMessage: "",

    token: "",

}

const authSlice = createAuthSlice({
    name: "user",
    initialState,


    reducers: (create) => ({

        setToken: (state, action) => {
            // console.log("HELLLO")
            // console.log("HELLLO", action.payload)
            state.token = action.payload
        },

        setNavPath: (state, action) => {
            state.navPath = action.payload
            state.navPath = ""

        },

        register: create.asyncThunk(
            async (state, thunkApi) => {
                try {
                    const res = await axios.post(`${authBaseURL}/register/user`, state);
                    return res.data;
                } catch (error) {
                    // Return error message for rejected handler
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Registration failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        toast.error(action.payload.message); // Show error as toast
                        state.errorMessage = action.payload.message;
                    } else {
                        state.user = Object.assign(state.user, action.payload.data);
                        state.withCredentials = true;
                        state.isAuth = false;
                        state.isLogin = false;
                        state.loginModalOpen = false;
                        state.token = action.payload.token;
                        state.onlineUser = state.onlineUser.concat(action.payload._id);
                        state.successMessage = "Registration successful!";
                        state.errorMessage = "";
                        toast.success("Registration successful!"); // Show success as toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Something went wrong";
                    toast.error(state.errorMessage); // Show error toast
                }
            }
        ),

        login: create.asyncThunk(
            async (state, thunkApi) => {
               
                const res = await axios.post(`${authBaseURL}/login/User`, state);
                return res.data;
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.error) {
                        state.errorMessage = action.payload.error;
                        state.successMessage = "";
                        state.isAuth = false;
                        toast.error(action.payload.error);
                    } else if (action.payload.token && action.payload.data) {
                        state.user = { ...state.user, ...action.payload.data };
                        state.withCredentials = true;
                        state.isAuth = true;
                        state.isLogin = true;
                        state.loginModalOpen = false;
                        state.token = action.payload.token;
                        state.successMessage = "Login successful!";
                        state.errorMessage = "";
                        state.loginModalMessage = true;
                        toast.success("Login successful!");
                    } else {
                        // Optionally handle unexpected responses
                        state.errorMessage = "Unexpected response.";
                        state.successMessage = "";
                        state.isAuth = false;
                        toast.error("Unexpected response.");
                    }
                },
                rejected: (state, action) => {
                    const errorMsg = action.error?.message || "Login failed";
                    state.errorMessage = errorMsg;
                    state.successMessage = "";
                    state.isAuth = false;
                    toast.error(errorMsg);
                }
            }
        ),

        changePassword: create.asyncThunk(
            async (payload, thunkApi) => {
                try {
                    const res = await axios.post(
                        `${authBaseURL}/changePassword/${payload.userId}/user`,
                        payload.state
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Password change failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Show error toast
                    } else {
                        state.user = Object.assign(state.user, action.payload.data);
                        state.successMessage = "Password changed successfully!";
                        state.errorMessage = "";
                        toast.success("Password changed successfully!"); // Show success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Password change failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Show error toast
                }
            }
        ),


        closeLoginModalMessage: create.reducer((state) => {
            state.loginModalMessage = false
        }),

        adminChangePassword: create.asyncThunk(
            async (payload, thunkApi) => {
                try {
                    const res = await axios.post(
                        `${authBaseURL}/adminChangePassword/${payload?.userId}/user`,
                        payload.state
                    );
                    return res.data;
                } catch (error) {
                    // Pass error message to rejected handler
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Admin password change failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Show error toast
                    } else {
                        state.successMessage = "Admin password changed successfully!";
                        state.errorMessage = "";
                        toast.success("Admin password changed successfully!"); // Show success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Admin password change failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Show error toast
                }
            }
        ),

        closeLoginModalMessage: create.reducer((state) => {
            state.loginModalMessage = false
        }),


        deleteUser: create.asyncThunk(
            async (payload, thunkApi) => {
                try {
                    const res = await axios.post(
                        `${authBaseURL}/deleteUser/${payload?.authId}/blocked/${payload?.userId}/delete`
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "User delete failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Error toast
                    } else {
                        state.successMessage = "User deleted successfully!";
                        state.errorMessage = "";
                        toast.success("User deleted successfully!"); // Success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "User delete failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Error toast
                }
            }
        ),

        logout: create.reducer((state) => {

            state.user = {}
            state.isAuth = false
            state.loginModalOpen = false
            state.isLogin = false
            state.withCredentials = false
            state.token = ""
            state.message = ""
            state.onlineUser = []
            state.inChatRoomRandom = []
            state.socketConnection = null

        }),

    
        editUser: create.asyncThunk(
            async (payload, thunkApi) => {
                try {
                    const res = await axios.post(
                        `${authBaseURL}/editProfile/${payload.id}/user`,
                        payload.state
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Profile update failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Show error toast
                    } else {
                        state.user = Object.assign(state.user, action.payload.data);
                        state.isEdit = false;
                        state.successMessage = "Profile updated!";
                        state.errorMessage = "";
                        toast.success("Profile updated!"); // Show success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Profile update failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Show error toast
                    state.isEdit = false;
                }
            }
        ),

        getAllUsers: create.asyncThunk(
            async (thunkApi) => {
                const res = await axios.get(authBaseURL + "/getAllUsers/user");
                return res.data;
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        {
                            state.message = action.payload.message;
                        }
                    } else {
                        state.allUsers = action.payload
                    }
                },
            }
        ),

        getSingleUser: create.asyncThunk(
            async (_id, thunkApi) => {
                // console.log("SINGLE HIT")
                // console.log("SINGLE HIT _id", _id)
                const res = await axios.get(`${authBaseURL}/getSingleUser/${_id}/user`);
                // console.log("RES_DATA", res.data)
                return res.data;
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.message = action.payload.message;
                    } else {

                        state.singleUser = Object.assign(state.singleUser, action.payload)
                    }
                },
            }
        ),

    
        blockedUser: create.asyncThunk(
            async (payload, thunkApi) => {
                try {
                    const res = await axios.post(
                        `${authBaseURL}/blockUser/${payload.userId}/Block/${payload.blockedUserId}/user`
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Block user failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Error toast
                    } else {
                        state.successMessage = "User blocked successfully!";
                        state.errorMessage = "";
                        toast.success("User blocked successfully!"); // Success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Block user failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Error toast
                }
            }
        ),

        unBlockedUser: create.asyncThunk(
            async (payload, thunkApi) => {
                try {
                    const res = await axios.post(
                        `${authBaseURL}/blockUser/${payload?.userId}/unBlock/${payload?.blockedUserId}/user`
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Unblock user failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Error toast
                    } else {
                        state.successMessage = "User unblocked successfully!";
                        state.errorMessage = "";
                        toast.success("User unblocked successfully!"); // Success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Unblock user failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Error toast
                }
            }
        ),

        setOnlineUser: (state, action) => {
            state.onlineUser = action.payload
        },

        // CHATROOMs
        setInChatRoomJustChatting: (state, action) => {
            state.inChatRoomJustChatting = action.payload
        },

        setSocketConnection: (state, action) => {
            state.socketConnection = action.payload
        }


    })
})

export const {

    setToken, setNavPath,
    register, login, logout,
    editUser, changePassword, adminChangePassword,
    deleteUser,
    getAllUsers, getSingleUser,
    setOnlineUser, setSocketConnection,
    setInChatRoomJustChatting,
    blockedUser, unBlockedUser,

    closeLoginModalMessage

} = authSlice.actions

export default authSlice.reducer