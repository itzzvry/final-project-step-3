import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Register.css";

const Login = ({onLogin, onSwitch}) => {
    const [formData, setFormData] = useState({
        login: "",
        password: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleLogin = async () => {
        if (!formData.login || !formData.password) {
            setError("Введите логин и пароль");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch("http://localhost:3000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    login: formData.login,
                    password: formData.password
                })
            });

    
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Ошибка входа");
            }

            localStorage.setItem("token", data.token);
            
        
            if (data.user) {
                localStorage.setItem("user", JSON.stringify(data.user));
            }

            alert("Вход выполнен успешно!");
            navigate("/feed");
        } catch (error) {
            console.error("Login error:", error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };
   
    const goToRegister = () => {
        navigate("/register");
    };

    return (
        <div className="login-container">
            <div className="card">
                <h1>Вход</h1>
                
                <input 
                    name="login" 
                    placeholder="Логин" 
                    value={formData.login}
                    onChange={handleChange}
                    disabled={loading}
                />
                <input 
                    name="password" 
                    type="password"
                    placeholder="Пароль" 
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                />
                
                {error && <p className="error">{error}</p>}
                
                <button onClick={handleLogin} disabled={loading}>
                    {loading ? "Вход..." : "Войти"}
                </button>
                
                <div className="auth-link">
                    <p>
                        Нет аккаунта?{" "}
                        <span onClick={goToRegister} className="link">
                            Зарегистрироваться
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;