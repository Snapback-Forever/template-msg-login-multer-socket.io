import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '../../redux/reducers/authReducer'

const LoginModal = ({ openLogin, setOpenLogin, openTerms, setOpenTerms }) => {

    const dispatch = useDispatch()

    const email = useSelector(state => state.auth.email)
    const password = useSelector(state => state.auth.password)
    const successMessage = useSelector(state => state.auth.successMessage)

    const [showPassword, SetShowPassword] = useState(false)

    const [state, setState] = useState({

        email,
        password

    })

    const handleInput = (e) => {
        let { name, value } = e.target
        setState({
            ...state,
            [name]: value
        })
    }

    const handleLogin = (e) => {
        e.preventDefault();
        dispatch(login(state))

    }

    useEffect(() => {
        if (successMessage !== "") {
            setOpenLogin(false)
            
            setState((preve)=> { 
                return{
                    ...preve,
                    email: "",
                    password: ""
                }
              })
            // Optionally clear success message after some time:
            // dispatch(clearSuccessMessage());
        }
    }, [successMessage]);

    const cancelRegister = () => {
         setOpenLogin(false)
         setOpenTerms(false)
         setOpenLogin(false)
    }


    return (
        <div className='loginModal scrollBar'>

            <div className='w-full'>
                <button onClick={cancelRegister} style={{ fontSize: "2vw" }} >❎</button>
            </div>

            <div style={{ height: "90%", width: "100%" }} className='flex justify-center items-center flex-col' >
                <div className='flex justify-center items-center flex-col'>

                    <form className='w-full h-85 text-center flex flex-col justify-center items-center' onSubmit={handleLogin}>

                        <label><b>Email</b></label>
                        <input
                            type="email"
                            name="email"
                            value={state.email || ""}
                            onChange={handleInput}
                            placeholder="email@mail.com"
                            className='text-center'
                            style={{ border: "solid lightgray" }}
                            required
                        />

                        <label><b>Password</b></label>
                        <div className='w-full text-center flex flex-row justify-center items-center'>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={state.password || ""}
                                onChange={handleInput}
                                placeholder="********"
                                className='text-center'
                                style={{ border: "solid lightgray" }}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => SetShowPassword(!showPassword)}
                            >
                                {showPassword ? (<div style={{ border: "solid lightgray", borderLeft: "none" }} title="Hide Password">😲</div>)
                                    : (<div style={{ border: "solid lightgray", borderLeft: "none" }} title="Show Password">😎</div>)}
                            </button></div>

                        <button type='submit' style={{ width: "90%", background: "goldenrod", color: "black", marginTop: "1vh" }} className='rounded'>Login</button>
                        <div className=' w-full h-full flex flex-col justify-end items-center' style={{ height: "7vh" }}>
                        <h6>OR</h6>
                            <button onClick={() => setOpenTerms(true)} style={{ width: "90%", background: "goldenrod", color: "black" }} className='rounded'>Register</button>
                        </div>

                        <div style={{ width: "100%", display: "flex", marginLeft: "2vw" }}>
                            <h6 style={{ marginTop: "1vh" }}><a href={'mailto:foreverAdmin2026@mail.com'}>Forgot Password? Need Help?</a></h6>
                        </div>
                    </form>

                </div>
            </div>

        </div>
    )
}

export default LoginModal
