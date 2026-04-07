import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./reducers/authReducer";
import messageReducer from "./reducers/messageReducers";
import chatRoomReducers from "./reducers/chatRoomReducers";
import replyReducer from "./reducers/replyReducer";
import groupReducer from "./reducers/groupReducer";


const store = configureStore({

    reducer: {

        auth: authReducer,
        msg: messageReducer,
        chat: chatRoomReducers,
        reply: replyReducer,
        group: groupReducer

    },

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false
        }),
        
})

export default store