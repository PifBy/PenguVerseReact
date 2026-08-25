import React, {useEffect, useState} from 'react';
import {Link, useNavigate} from "react-router-dom";
import {motion} from "framer-motion";

import {useDispatch, useSelector} from "react-redux";
import {checkIsAuth, clearStatus, registerUser} from "../redux/features/auth/authSlice.js";
import {toast} from "react-toastify";
import {Helmet} from "react-helmet-async";

export const RegisterPage = () => {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const isAuth = useSelector(checkIsAuth)
    const { status } = useSelector( state => state.auth );
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuth) {
            navigate("/game");
        }
        if (status) {
            toast(status)
        }
    }, [status, isAuth, navigate]);

    const handleSubmit = () => {
        try {
            dispatch(registerUser({username, email, password}));
            setUsername("");
            setEmail("");
            setPassword("");
        } catch (e) {
            console.log(e)
        }
    }
    return (
        <motion.div
            initial={{ opacity: 1, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
        >
            <Helmet>
                <title>Реєстрація | PenguVerse</title>
            </Helmet>
        <form
            className="max-w-md w-full p-10 mt-28
               bg-black/15 backdrop-blur-sm
               border border-white/20 rounded-[30px]
               shadow-[0_20px_50px_rgba(0,0,0,0.4)]
               outline-violet-500 outline-offset-2 outline"
            onSubmit={(event) => event.preventDefault()}
        >
            <p className="
                text-center font-bold text-6xl mb-2 pb-3
                bg-gradient-to-b from-white to-purple-200 bg-clip-text text-transparent
                tracking-tight
                filter drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]
            ">
                PenguVerse
            </p>
            <h1 className="
                text-lg font-bold text-center uppercase tracking-[0.3em]
                text-purple-100 mb-4 opacity-90
                drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]
            ">
                Реєстрація
            </h1>
            <div className="relative w-full max-w-[320px] mx-auto mb-5 text-lg text-gray-400 text-center">
                <i className="fas fa-user absolute left-4 top-1/2 -translate-y-1/2 text-purple-500 transition-all duration-300"></i>
                <input type="text"
                       value={username}
                       onChange={event => setUsername(event.target.value)}
                       placeholder="Username"
                       className="mt-1 text-gray-700 w-full rounded-xl bg-white/60  focus:bg-white
                border-2 border-transparent focus:border-purple-500
                py-3 pl-10 px-4 text-lg outline-none placeholder:text-gray-700/80
                transition-all duration-300"/>
            </div>
            <div className="relative w-full max-w-[320px] mx-auto mb-5 text-lg text-gray-400 text-center">
                <i className="fas fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-purple-500 transition-all duration-300"></i>
                <input type="email"
                       value={email}
                       onChange={event => setEmail(event.target.value)}
                       placeholder="Email@gmail.com"
                       className="mt-1 text-gray-700 w-full rounded-xl bg-white/60  focus:bg-white
                border-2 border-transparent focus:border-purple-500
                py-3 pl-10 px-4 text-lg outline-none placeholder:text-gray-700/80
                transition-all duration-300"/>
            </div>
            <div className="relative w-full max-w-[320px] mx-auto mb-5 text-lg text-gray-400 text-center">
                <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-purple-500 transition-all duration-300"></i>
                <input type="password"
                       value={password}
                       onChange={event => setPassword(event.target.value)}
                       placeholder="Password"
                       className="text-gray-700 w-full rounded-xl bg-white/60 focus:bg-white
                       border-2 border-transparent focus:border-purple-500
                       py-3 pl-10 px-4 text-lg outline-none placeholder:text-gray-700/80
                       transition-all duration-300"/>
            </div>

            <div className="flex flex-col gap-4 items-center mt-4">
                <button
                    type="submit"
                    onClick={handleSubmit}
                    className="
                    relative group overflow-hidden
                    flex justify-center items-center text-lg font-bold
                    border-2 border-violet-400/50 text-white cursor-pointer

                    bg-gradient-to-r from-violet-600 via-fuchsia-500 to-violet-600
                    bg-[length:200%_auto] animate-shimmer

                    shadow-[0_0_15px_rgba(138,43,226,0.4)]
                    hover:shadow-[0_0_25px_rgba(138,43,226,0.8)]

                    hover:scale-105 hover:-translate-y-1
                    active:scale-95 active:translate-y-0

                    rounded-full py-2 px-5
                    transition-all duration-300 ease-out
                "
                >
                    <span className="relative z-10 tracking-wider">Зареєструватися</span>

                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md"></div>
                </button>

                <Link
                    to="/login"
                    className="flex justify-center items-center text-lg text-white opacity-70
                    hover:opacity-100 transition duration-500
                    hover:scale-105"
                >
                    Маєте аккаунт?
                </Link>
            </div>
        </form>
        </motion.div>
    );
};