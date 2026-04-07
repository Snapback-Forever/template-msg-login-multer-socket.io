import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { register } from "../../redux/reducers/authReducer"
import uploadFile from "../../helpersFolder/uploadFile"

const RegisterModal = ({ openLogin, setOpenLogin, openTerms, setOpenTerms, openRegister, setOpenRegister }) => {

    const dispatch = useDispatch()

    const successMessage = useSelector(state => state.auth.successMessage)

    const [showPassword, SetShowPassword] = useState(false)

    const locationList = [
        "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado",
        "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho",
        "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine",
        "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri",
        "Montana", "Nebraska", "Nevada", "New-Hampshire", "New-Jersey", "New-Mexico",
        "New-York", "North-Carolina", "North-Dakota", "Ohio", "Oklahoma", "Oregon",
        "Pennsylvania", "Rhode-Island", "South-Carolina", "South-Dakota", "Tennessee",
        "Texas", "Utah", "Vermont", "Virginia", "Washington", "West-Virginia",
        "Wisconsin", "Wyoming"
    ]

    const [formData, setFormData] = useState({

        profilePic: "",

        profilePicFileId: null,  // for MongoDB / GridFS metadata
        profilePicBucketName: null,

        profilePicFile: null,       // File object (client only, NOT sent to MongoDB)
        profilePicPreview: null,    // preview URL (client only)

        accountName: "",
        firstName: "",
        lastName: "",
        location: "",
        email: "",
        password: "",
        password2: "",
        dateOfBirth: "",
        accept: true,
        isCompany: false,
        registerModalOpen: false

    })

    const handleInput = (e) => {
        let { name, value } = e.target
        setFormData({
            ...formData,
            [name]: value
        })
    }

    // For file uploads MULTER (PNG/JPG/JPEG/GIF)
    const handleProfilePicUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        // Revoke old preview URL to avoid leaks
        if (formData.profilePicPreview) {
            URL.revokeObjectURL(formData.profilePicPreview);
        }
        const previewUrl = URL.createObjectURL(file);
        setFormData((prev) => ({
            ...prev,
            profilePicFile: file,
            profilePicPreview: previewUrl,
        }));
    };

    // ➡️➡️➡️ IMPORTANT -----> THIS IS IMPORTANT TO MAKE SURE YOU ARE ONLY SAVING THE DOCUMENTS YOU ARE UPLOADING NOT ALL DOCUMENTS THAT HAVE BEEN SELECTED. IF YOU DONT DO THIS IT WILL DOWNLOAD A BUNCH OF NOT USED FILES AND TAKE UP NEEDLESS SPACE!!!!
    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation()
        let uploadResult = null;
        // 1) If user selected a file, upload it now
        if (formData.profilePicFile) {
            const body = new FormData();
            body.append("image", formData.profilePicFile);
            const res = await fetch("http://localhost:8080/upload/image", {
                method: "POST",
                body,
            });
            if (!res.ok) {
                // handle error or show message
                throw new Error("Image upload failed");
            }
            uploadResult = await res.json(); // { url, fileId, bucketName }
        }
        // 2) Build final payload for registration
        const state = {
            ...formData,
            profilePic: uploadResult?.url ?? formData.profilePic,
            profilePicFileId: uploadResult?.fileId ?? formData.profilePicFileId,
            profilePicBucketName: uploadResult?.bucketName ?? formData.profilePicBucketName,
        };
        // 3) Dispatch registration with final data
        dispatch(register(state));
        setUploadPhoto(null)
    };


    useEffect(() => {
        if (successMessage !== "") {
            setOpenRegister(false)
            setOpenLogin(true)
            setOpenTerms(false)

            setFormData((preve) => {
                return {
                    ...preve,
                    profilePic: "",

                    profilePicFileId: null,  // for MongoDB / GridFS metadata
                    profilePicBucketName: null,
            
                    profilePicFile: null,       // File object (client only, NOT sent to MongoDB)
                    profilePicPreview: null,    // preview URL (client only)
                    accountName: "",
                    firstName: "",
                    lastName: "",
                    location: "",
                    email: "",
                    password: "",
                    password2: "",
                    dateOfBirth: "",
                    accept: true,
                    isCompany: false,

                }
            })
            // Optionally clear success message after some time:
            // dispatch(clearSuccessMessage());
        }
    }, [successMessage]);

    const [uploadPhoto, setUploadPhoto] = useState("")


    const cancelRegister = () => {
        setOpenLogin(false)
        setOpenTerms(false)
        setOpenRegister(false)
    }


    return (

        <div className='registerModal'>
            <div className='w-full'>
                <button onClick={() => cancelRegister()} style={{ fontSize: "5vh" }}>❎</button>
            </div>

            <h1 className='text-center'><u>REGISTER NEW USER</u></h1>
            <form onSubmit={handleRegisterSubmit} className='flex flex-col items-center w-full gap-0.1'>

                {/* THIS IS LINK TO AN IMAGE OR UPLOAD PROFILE PIC */}

                {/* Profile Pic URL (manual entry) */}
                {formData?.profilePicPreview === null ? <> <h4 style={{ width: "80%" }}>
                    Profile Picture URL:
                </h4>
                    <input
                        style={{ border: "solid lightGrey", background: "white", width: "80%" }}
                        type="text"
                        name="profilePic"
                        value={formData.profilePic}
                        onChange={handleInput}
                        placeholder='http://localhost:5173/exampleImageLink.com'
                    /></>
                    : ""}

                {/* Or upload a file (including GIFs) */}
                <div
                    style={{
                        width: "80%",
                        background: "white",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        padding: "1vh",
                        marginTop: "1rem",
                    }}
                >
                    <h4
                        style={{

                            width: "80%",
                            textAlign: "center",
                        }}
                    >
                        {formData?.profilePicPreview === null ? "Or Upload a profile picture:" : "Picture Ready For Upload"}
                    </h4>
                    <input
                        type="file"
                        // MAKE SURE DEPENDING ON WHAT YOU WANT TO UPLOAD THIS IS SET CORRECTLY. FOR EXAMPLE IF IT IS AN MP4 File THEN YOU NEED TO ADD THIS FOR IT TO ALLOW THE FILE
                        accept=".png,.jpg,.jpeg,.gif"
                        onChange={handleProfilePicUpload}
                        style={{ background: "green", width: "80%", color: 'white' }}
                    />
                    <img
                        src={formData.profilePicPreview}
                        style={{ maxWidth: "10vw", margin: "0.5vh" }}
                    />
                </div>

                {/* END OF PROFILE PIC */}

                <label htmlFor='accountName' className='text-center'>
                    <b>Account Name</b> --- <b>will NOT recognize Spaces!!! </b>
                </label>
                <input
                    type='text'
                    name='accountName'
                    value={formData.accountName || ""}
                    onChange={handleInput}
                    placeholder='Example foreverNeeded '
                    className='w-50 text-center'
                    style={{ border: "solid lightgray" }}
                    maxLength={20}
                />

                <input
                    type="text"
                    name='accept'
                    value={formData.accept || ""}
                    onChange={handleInput}
                    checked
                    hidden
                />

                <label htmlFor='firstName'><b>First Name</b></label>
                <input
                    type='text'
                    name='firstName'
                    value={formData.firstName || ""}
                    onChange={handleInput}
                    placeholder='Visible to Admin'
                    className='w-50 text-center'
                    style={{ border: "solid lightgray" }}
                    maxLength={30}
                />

                <label htmlFor='lastName'><b>Last Name</b></label>
                <input
                    type='text'
                    name='lastName'
                    value={formData.lastName || ""}
                    onChange={handleInput}
                    placeholder='Visible to Admin'
                    className='w-50 text-center'
                    style={{ border: "solid lightgray" }}

                />

                <label htmlFor='email'><b>Email</b></label>
                <input
                    type='email'
                    name='email'
                    value={formData.email || ""}
                    onChange={handleInput}
                    placeholder='example@mail.com'
                    className='w-50 text-center'
                    style={{ border: "solid lightgray" }}
                />

                <label><b>Password</b></label>
                <div className='w-full text-center flex flex-row justify-center items-center'>
                    <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password || ""}
                        onChange={handleInput}
                        placeholder="Atleast 8 characters - 1 uppercase letter - 1 lowercase letter & - 1 number"
                        className='w-50 text-center'
                        style={{ border: "solid lightgray" }}
                    />

                    <button
                        type="button"
                        onClick={() => SetShowPassword(!showPassword)}
                    >
                        {showPassword ? (<div style={{ border: "solid lightgray", borderLeft: "none" }} title="Hide Password">😲</div>)
                            : (<div style={{ border: "solid lightgray", borderLeft: "none" }} title="Show Password">😎</div>)}
                    </button>
                </div>

                <label><b>Re-enter Password</b></label>
                <div className='w-full text-center flex flex-row justify-center items-center'>
                    <input
                        type={showPassword ? "text" : "password"}
                        name="password2"
                        value={formData.password2 || ""}
                        onChange={handleInput}
                        placeholder="********"
                        className='w-50 text-center'
                        style={{ border: "solid lightgray" }}
                    />

                    <button
                        type="button"
                        onClick={() => SetShowPassword(!showPassword)}
                    >
                        {showPassword ? (<div style={{ border: "solid lightgray", borderLeft: "none" }} title="Hide Password">😲</div>)
                            : (<div style={{ border: "solid lightgray", borderLeft: "none" }} title="Show Password">😎</div>)}
                    </button></div>

                <label><b>Date of Birth</b></label>
                <input
                    type='date'
                    name='dateOfBirth'
                    value={formData.dateOfBirth || ""}
                    onChange={handleInput}
                    className='w-50 text-center'
                    style={{ border: "solid lightgray" }}
                />

                <label htmlFor="location"><b>Your Location</b></label>

                <select
                    name="location"
                    value={formData.location}
                    onChange={handleInput}
                    style={{ border: "solid lightGrey", background: "white", width: "80%" }}
                    required
                >
                    <option value="">-- Select A State --</option>
                    {locationList.map((state) => (
                        <option key={state} value={state}>
                            {state}
                        </option>
                    ))}
                </select>

                <label htmlFor="location" className='text-center'><b>Are You A Providing Services Or Seeking Services?</b></label>
                <h6 className='text-center'><u>Providing Services, Means You Are On This Site To Offer Mentorship, Peer-Support, Consolers, Groups Meetings, & ect...</u></h6>
                <h6 className='text-center'><u>Seeking Services, Means You Are On This Site To Get Connected With The Services Being Offered</u></h6>

                <select
                    type="text"
                    name="isCompany"
                    id="isCompany"
                    value={formData.isCompany || ""}
                    onChange={handleInput}
                    required={true}
                    title="Will be visible to public"
                    className='w-50 text-center'
                    style={{ border: "solid lightgray" }}
                >
                    <option value=""> --select-one-- </option>

                    <option value="true">Providing Services</option>
                    <option value="false">Exploring Services</option>



                </select>


                <div className='w-full flex justify-center m-2'>
                    <button type="submit" style={{ width: "50%", color: "black" }} className='bg-green-400 rounded' >Submit Registration</button>
                </div>

            </form>

        </div>

    )
}

export default RegisterModal
