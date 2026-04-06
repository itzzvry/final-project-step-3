import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Register.css";

const Register = () => {
    const [user, setUser] = useState({
        login: "",
        password: "",
        role: "student",
        name: "",
        surname: "",
        birthDate: ""
    });
    
    const [msg, setMsg] = useState("");
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setUser({
            ...user,
            [e.target.name]: e.target.value
        });
    };

    const handleNext = () => {
        if (!user.login.trim()) {
            setMsg("Введите логин");
            return;
        }
        if (!user.password.trim()) {
            setMsg("Введите пароль");
            return;
        }
        if (user.password.length < 6) {
            setMsg("Пароль должен содержать минимум 6 символов");
            return;
        }
        
        setMsg("");
        setStep(2);
    };
    const CheckPasswords = (pass1, pass2) =>{
        if (pass1!=pass2){
            setError("Пароли не совпадают")
        }

    }
    const handleBack = () => {
        setStep(1);
        setMsg(""); 
    };

    const handleRegister = async () => {
        if (!user.name || !user.surname) {
            setMsg("Пожалуйста, введите имя и фамилию");
            return;
        }
        
        setLoading(true);
        setMsg("");
        
        try {
            const requestBody = {
                login: user.login,
                password: user.password,
                role: user.role
            };
            
            console.log("Sending registration request:", requestBody);
            
            const response = await fetch("http://localhost:3000/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                }, 
                body: JSON.stringify(requestBody)
            });
            
           
            
            
            const responseText = await response.text();
            
            
        
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error("Failed to parse JSON:", parseError);
                throw new Error(`Сервер вернул ошибку: ${responseText.substring(0, 100)}`);
            }
            
            if (!response.ok) {
                throw new Error(data.error || "Registration failed");
            }
            
            alert("Регистрация успешна!");
            navigate('/');
        } catch (error) {
            console.error("Registration error:", error);
            setMsg(error.message);
        } finally {
            setLoading(false);
        }
    };

    const goToLogin = () => {
        navigate("/login");
    };

    return (
        <div className="register-container">
            <div className="card">
                <h1>Регистрация</h1>
                
                {step === 1 && (
                    <>
                        <input 
                            name="login" 
                            placeholder="Логин" 
                            value={user.login}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        <input 
                            name="password" 
                            type="password"
                            placeholder="Пароль" 
                            value={user.password}
                            onChange={handleChange}
                            disabled={loading}
                        />
                       
                        <select 
                            name="role" 
                            value={user.role} 
                            onChange={handleChange}
                            disabled={loading}
                        >
                            <option value="student">Ученик</option>
                            <option value="teacher">Учитель</option>
                        </select>
                        
                        <button onClick={handleNext} disabled={loading}>
                            Далее
                        </button>
                        <div className="auth-link">
                            <p>
                                Уже есть аккаунт?{" "}
                                <span onClick={goToLogin} className="link">
                                    Войти
                                </span>
                            </p>
                        </div>
                    </>
                )}
                
                {step === 2 && (
                    <>
                        <input 
                            name="name" 
                            placeholder="Ваше имя" 
                            value={user.name}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        <input 
                            name="surname" 
                            placeholder="Ваша фамилия" 
                            value={user.surname}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        <input 
                            type="date" 
                            name="birthDate" 
                            value={user.birthDate}
                            onChange={handleChange}
                            disabled={loading}
                        />
                        
                        <div className="buttons">
                            <button onClick={handleBack} disabled={loading}>
                                Назад
                            </button>
                            <button onClick={handleRegister} disabled={loading}>
                                {loading ? "Регистрация..." : "Зарегистрироваться"}
                            </button>
                        </div>
                    </>
                )}
                
                {msg && <p className="msg">{msg}</p>}
            </div>
        </div>
    );
};

export default Register;