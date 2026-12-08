import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
    const [register, setRegister] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const { login } = useAuth();
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();

        try {
            if (register) {
                await api("/auth/register", "POST", {
                    name, email, password
                });

                setRegister(false);
                setMessage("Registration successful. Please login.");
            } else {
                const data = await api("/auth/login", "POST", {
                    email, password
                });

                login(data);
                navigate(data.role === "agent" ? "/agent" : "/book");
            }
        } catch (err) {
            setMessage(err.message);
        }
    }

    return (
        <form onSubmit={submit}>
            <h2>{register ? "Register" : "Login"}</h2>

            {register && (
                <input placeholder="Name" value={name}
                    onChange={e => setName(e.target.value)} required />
            )}

            <input type="email" placeholder="Email" value={email}
                onChange={e => setEmail(e.target.value)} required />

            <input type="password" placeholder="Password" value={password}
                onChange={e => setPassword(e.target.value)} required />

            <button>{register ? "Register" : "Login"}</button>

            <button type="button" onClick={() => {
                setRegister(!register);
                setMessage("");
            }}>
                {register ? "Already registered? Login" : "Create Account"}
            </button>

            <p>{message}</p>
        </form>
    );
}