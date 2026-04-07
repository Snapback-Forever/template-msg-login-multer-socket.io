import { buildCreateSlice, asyncThunkCreator } from "@reduxjs/toolkit"

export const createAuthSlice = buildCreateSlice({
    creators: { asyncThunk: asyncThunkCreator }
})

export const createMessageReducer = buildCreateSlice({
    creators: { asyncThunk: asyncThunkCreator }
})

export const createChatRoomReducer = buildCreateSlice({
    creators: { asyncThunk: asyncThunkCreator }
})

export const createReplyReducer = buildCreateSlice({
    creators: { asyncThunk: asyncThunkCreator }
})

export const createGroupSlice = buildCreateSlice({
    creators: { asyncThunk: asyncThunkCreator }
})
