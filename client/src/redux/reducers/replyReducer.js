
import axios from "axios";
import { createReplyReducer } from "../creator";
import { toast } from "react-hot-toast";


const initialState = {
    
    reply: [],
    allReplys: [],

    replyUserId: "",
    replyAccountName: "",
    replyLocation: "",
    replyMessage: "",

    replyDeleted: false,
    seeReplys: false
}

const replyReducer = createReplyReducer({

    name: "reply",
    initialState,
    reducers: (create) => ({



        makeReply: create.asyncThunk(
            async (payload, thunkApi) => {
                console.log("reply payload", payload)
                try {
                    const res = await axios.post(
                        `http://localhost:8080/reply/addReply/${payload.replyId}`,
                        payload.addReply,replyUserId

                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Reply creation failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Show error toast
                    } else {
                        state.reply = Object.assign(state.reply, action.payload);
                        state.replyDeleted = false;
                        state.seeReplys = true;
                        state.replyUserId = "";
                        state.replyAccountName = "";
                        state.replyLocation = "";
                        state.replyMessage = "";
                        state.successMessage = "Reply created successfully!";
                        state.errorMessage = "";
                        toast.success("Reply created successfully!"); // Show success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Reply creation failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Show error toast
                }
            }
        ),

        deleteReply: create.asyncThunk(
            async (replyDelete, thunkApi) => {
                try {
                    const res = await axios.post(
                        `http://localhost:8080/reply/deleteReply/${replyDelete}`
                    );
                    return res.data;
                } catch (error) {
                    return thunkApi.rejectWithValue(error.response?.data?.message || "Reply delete failed");
                }
            },
            {
                fulfilled: (state, action) => {
                    if (action.payload.message) {
                        state.errorMessage = action.payload.message;
                        state.successMessage = "";
                        toast.error(action.payload.message); // Show error toast
                    } else {
                        state.allReplys = Object.assign(state.allReplys, action.payload);
                        state.replyDeleted = true;
                        state.seeReplys = false;
                        state.successMessage = "Reply deleted successfully!";
                        state.errorMessage = "";
                        toast.success("Reply deleted successfully!"); // Show success toast
                    }
                },
                rejected: (state, action) => {
                    state.errorMessage = action.payload || "Reply delete failed";
                    state.successMessage = "";
                    toast.error(state.errorMessage); // Show error toast
                }
            }
        ),


        getSingleReply: create.asyncThunk(
            async (replyId, thunkApi) => {

                const res = await axios.get(`http://localhost:8080/reply/singleReply/${replyId}`)

                return res.data
            }, {
            fulfilled: (state, action) => {

                state.allReplys = action.payload
                state.replyDeleted = false
                state.seeReplys = false
            }
        }
        ),

        getAllReplys: create.asyncThunk(
            async (_id, thunkApi) => {
        
                    // console.log("THIS IS GET ALL");
                    const res = await axios.get(`http://localhost:8080/reply/allReply`);
                    // console.log("THIS IS RES DATA GET ALL", res.data);
                    return res.data;
        
            }, {
            fulfilled: (state, action) => {
                // console.log("ACTION PAYLOAD", action)
                state.allReplys = action.payload
                state.replyDeleted = false
                state.seeReplys = false
            }
        }
        )

    })
})

export const { makeReply, deleteReply, getAllReplys } = replyReducer.actions

export default replyReducer.reducer