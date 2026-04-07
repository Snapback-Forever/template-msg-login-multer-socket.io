import axios from "axios";
import { createChatRoomReducer } from "../creator.js";
import { toast } from "react-hot-toast";

const initialState = {

    postRefresh: false,

}

const messagesSlice = createChatRoomReducer({
    name: "chatRoomPost",
    initialState,
    

    reducers: (create) => ({


        clearPostInput: create.reducer((state) => {
            state.seekingProductType = ""
            state.postRefresh = false
        }),


        makePost: create.asyncThunk(
            async (addPost, thunkApi) => {
                try {
                    const res = await axios.post(
                        `http://localhost:8080/post/addPost/${addPost.userId}`,
                        addPost
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Post creation failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Show error toast
                    } else {
                        state.post = Object.assign(state.post, action.payload);
                        state.postRefresh = true;
                        state.successMessage = "Post created successfully!";
                        state.errorMessage = "";
                        toast.success("Post created successfully!"); // Show success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Post creation failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Show error toast
                }
            }
        ),

        deletePost: create.asyncThunk(
            async (postId, thunkApi) => {
                try {
                    const res = await axios.post(
                        `http://localhost:8080/post/deletePost/${postId}`
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Post delete failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Error toast
                    } else {
                        state.successMessage = "Post deleted successfully!";
                        state.errorMessage = "";
                        toast.success("Post deleted successfully!"); // Success toast
                    }
                    state.postRefresh = true;
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Post delete failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Error toast
                }
            }
        ),

        updatePost: create.asyncThunk(
            async ({ postId, data }, thunkApi) => {
                try {
                    const res = await axios.post(
                        `http://localhost:8080/post/updatePost/${postId}`,
                        data
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Post update failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Error toast
                    } else if (action.payload.post) {
                        state.post = action.payload.post;
                        state.postRefresh = false;
                        state.successMessage = "Post updated successfully!";
                        state.errorMessage = "";
                        toast.success("Post updated successfully!"); // Success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Post update failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage);
                }
            }
        ),

        getAllPost: create.asyncThunk(
            async (_id, thunkApi) => {

                const res = await axios.get(`http://localhost:8080/post/getAllPost`)

                return res.data
            }, {
            fulfilled: (state, action) => {
                state.post = action.payload
                state.postRefresh = false
            }
        }
        )

    })
})


export const {

    updatePost,
    deletePost,
    makePost,
    getAllPost,
    clearPostInput,

} = messagesSlice.actions

export default messagesSlice.reducer