import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/News.css"
export default function News() {
    const [user, setUser] = useState(null);  
    const [users, setUsers] = useState([]);  
    const [events, setEvents] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    
    const getToken = () => localStorage.getItem("token");
    const navigate = useNavigate();
    
    
    const isTeacher = () => {
        return user && (user.role === "teacher" || user.role === "admin");
    };
    
   
    const fetchUserProfile = async () => {
        try {
            const token = getToken();
            const response = await fetch("http://localhost:3000/me", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setUser(data);
                console.log(data);
                localStorage.setItem("user", JSON.stringify(data));
            }
        } catch (err) {
            console.log(err);
        }
    };
    
    const fetchUserNews = async () => {
        try {
            const token = getToken();
            const response = await fetch('http://localhost:3000/api/events', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                console.log(data);
                setEvents(data);
            }
        } catch (error) {
            console.log(error);
        }
    };
    

    const fetchUsers = async () => {
        try {
            const token = getToken();
            const response = await fetch('http://localhost:3000/api/events/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                
                setUsers(data);
            }
        } catch (err) {
            console.error("Error fetching users:", err);
        }
    };
    
    const createEvent = async (eventData) => {
        try {
            const token = getToken();
            const response = await fetch('http://localhost:3000/api/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(eventData)
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log("Event created:", data);
                await fetchUserNews();
                setShowCreateForm(false);
                alert("Событие успешно создано!");
            } else {
                const error = await response.json();
                alert("Ошибка при создании: " + error.error);
            }
        } catch (err) {
            console.error(err);
            alert("Ошибка сети при создании события");
        }
    };
    
  
    useEffect(() => {
        const token = getToken();
        if (!token) {
            navigate('/login');
            return;
        }
        
        const loadAllData = async () => {
            await Promise.all([
                fetchUserProfile(),
                fetchUserNews(),
                fetchUsers()
            ]);
        };
        
        loadAllData();
    }, []);
    
    const handleBack = () => {
        navigate('/feed');
    };
    

    const CreateEventForm = () => {
        const [title, setTitle] = useState('');
        const [content, setContent] = useState('');
        const [selectedUsers, setSelectedUsers] = useState([]);
        const [searchTerm, setSearchTerm] = useState('');
        const handleSubmit = (e) => {
            e.preventDefault();
            if (selectedUsers.length === 0) {
                alert("Выберите хотя бы одного получателя");
                return;
            }
            createEvent({ title, content, receiverIds: selectedUsers });
        };
        const filteredUsers = users.filter(user => 
        (user.username || user.login).toLowerCase().includes(searchTerm.toLowerCase())
    );
        return (
            <div className="createevent">
                <h3 className="create-event-title">Создать новое событие</h3>
                
                <form onSubmit={handleSubmit} >
                    <div className="title">
                        <label>Заголовок:</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="content">
                        <label>Содержание:</label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            rows="4"
                        />
                    </div>
                    
                    <div >
                        <label>Выберите получателей:</label>
                        <div className="list">
                            <input type="text" value = {searchTerm} onChange={(e)=>setSearchTerm(e.target.value)}></input>
                            <div className="list">{filteredUsers.length===0?(
                                <p>Пользователи не найдены</p>
                            ):(filteredUsers.map(user=>(
                                <label key = {user.id}>
                                    <input type = "checkbox" checked = {selectedUsers.includes(user.id)} onChange={(e)=>{if (e.target.checked){
                                        setSelectedUsers([...selectedUsers, user.id]);
                                        setSearchTerm("")

                                    }
                                        else{setSelectedUsers(selectedUsers.filter(id => id !== user.id));}
                                    }}></input>
                                    {user.login}
                                </label>
                            )))}</div>
                                                {selectedUsers.length > 0 && (
                        <div className="selected-info">
                            Выбрано: {selectedUsers.length}
                        </div>
                    )}
                        </div>
                    </div>
                    
                    <div className="buttons">
                        <button type="submit" className="submitbtn">
                            Создать
                        </button>
                        <button 
                            type="button" 
                            onClick={() => setShowCreateForm(false)} className="discardbth"
                        >
                            Отмена
                        </button>
                    </div>
                </form>
            </div>
        );
    };
    
    return (
        <div>
            <h1 onClick={handleBack}>
                ← Назад
            </h1>
            
           
            <h2>События и новости!</h2>
            {isTeacher() && !showCreateForm && (
                <button className="createbtn" onClick={() => setShowCreateForm(true)}>
                    + Создать событие
                </button>
            )}
            
           
            {showCreateForm && <CreateEventForm />}
            
           
            <div>
                <h3>Ваши события:</h3>
                {events.length === 0 ? (
                    <p>Нет событий</p>
                ) : (
                    events.map(event => (
                        <div className="eventcard" key={event.id}>
                            <h4 className="eventtitle">{event.title}</h4>
                            <p className="eventcontent">{event.content}</p>
                            <small>
                                Создано: {new Date(event.created_at).toLocaleString()}
                                {event.creator_name && ` | Автор: ${event.creator_name}`}
                            </small>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
