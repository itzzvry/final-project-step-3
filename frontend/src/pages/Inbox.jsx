import React from "react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Inbox.css"
const api = import.meta.env.VITE_API_URL;
export default function Inbox() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [showWriteForm, setShowWriteForm] = useState(false);
  const [showsent, SetShowSent] = useState(false);
  const [selectedlet, Setselectedlet] = useState(null);
  const getToken = () => localStorage.getItem("token");

  const fetchUserProfile = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${api}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        console.log(data);
        localStorage.setItem("user", JSON.stringify(data));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReceived = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${api}/api/letters`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setReceived(data);
        console.log(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSent = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${api}/api/letters/sent`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log(data);
        setSent(data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = getToken();
      const response = await fetch(`${api}/api/letters/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };
  

  const writeLetter = async (letdata) => {

    try {
      const token = getToken();
      const response = await fetch(`${api}/api/letters`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(letdata),
      });
      if (response.ok) {
        const data = await response.json();
        console.log("letter is sent", data);
        await fetchSent();
        setShowWriteForm(false);
      } else {
        const error = await response.json();
        console.log(error);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate("/login");
      return;
    }
    const loadAllData = async () => {
      await Promise.all([
        fetchReceived(),
        fetchUserProfile(),
        fetchSent(),
        fetchUsers(),
      ]);
    };
    loadAllData(); 
  }, []);
  const WriteLetterForm = () => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [receivers, setReceivers] = useState([]);
    const [term, setTerm] = useState("");
    const [openedgroups, setOpenedgroups]=useState({})
    const handleSubmit = (e) => {
      e.preventDefault();
      if (receivers.length === 0) {
        alert("Choose at least one recipient");
        return;
      }
      writeLetter({ title, content, receiverIds: receivers });
    };

  const grouped = users.reduce((acc,user)=>{
    if (!acc[user.group_name]) acc[user.group_name]=[];
    acc[user.group_name].push(user)
    return acc;
  },{})
  const filteredgroups = Object.entries(grouped).filter(([group, users]) => {
  const termlower = term.toLowerCase();
  if (group.toLowerCase().includes(termlower)) return true;
  return users.some(
    (u) =>
      u.name.toLowerCase().includes(termlower) ||
      u.surname.toLowerCase().includes(termlower)
  );
});

  const toggleGroup = (group) => {
  setOpenedgroups((prev) => ({
    ...prev,
    [group]: !prev[group]
  }));
};


    return (
      <div className="WriteLetter">
        <h3>Написать письмо</h3>
        <form onSubmit={handleSubmit}>
          <div className="title">
            <label>Тема</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="content">
            <label>Содержание</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>
          <div>
  <label>Выберите получателей</label>

  <div className="list">
    <input
      type="text"
      value={term}
      onChange={(e) => setTerm(e.target.value)}
      placeholder="Поиск пользователей..."
    />

    <div className="users-list">
      {filteredgroups.length === 0 ? (
        <p>Пользователи не найдены</p>
      ) : (
        filteredgroups.map(([group, users]) => (
          <div key={group} className="group-block">
            <div
              className="group-header"
              onClick={() => toggleGroup(group)}
              style={{ cursor: "pointer", fontWeight: "bold" }}
            >
              {group}
            </div>

            {openedgroups[group] && (
              <div className="group-users">
                {users.map((user) => (
                  <label key={user.id}>
                    <input
                      type="checkbox"
                      checked={receivers.includes(user.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setReceivers([...receivers, user.id]);
                        } else {
                          setReceivers(
                            receivers.filter((id) => id !== user.id)
                          );
                        }
                      }}
                    />
                    {user.name} {user.surname}
                  </label>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  </div>
</div>

          <div className="buttons">
            <button type="submit" className="submitbtn">
              Создать
            </button>
            <button type="button" onClick={() => setShowWriteForm(false)}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    );
  };

  return (
    <>
      <button onClick={() => navigate("/")}>Go back</button>
      <h1>Письма</h1>
      {!showWriteForm && (
        <button className="createbtn" onClick={() => setShowWriteForm(true)}>
          Написать
        </button>
      )}
      {showWriteForm && <WriteLetterForm />}

      <div className="letters-container">
        {!showsent && (
          <div className="received-letters">
            <h2>Полученные</h2>
            {received.length === 0 ? (
              <p>Нет писем</p>
            ) : (
              received.map((letter) => (
                <div
                  key={letter.id}
                  onClick={() => Setselectedlet(letter)}
                  className="letter"
                >
                  <h4>{letter.title}</h4>
                  <p>{letter.content}</p>
                  <small>От: {letter.sender_name}</small>
                </div>
              ))
            )}
          </div>
        )}

        {showsent && (
          <div className="sent-letters">
            {sent.length === 0 ? (
              <p>Нет отправленных писем</p>
            ) : (
              sent.map((letter) => (
                <div
                  key={letter.id}
                  className="letter"
                  onClick={() =>{ Setselectedlet(letter); console.log(selectedlet)}}
                >
                  <h4>{letter.title}</h4>
                  <h3>{letter.content}</h3>
                  
                </div>
              ))
            )}
          </div>
        )}
        {selectedlet && (
          <div
            className="modal-overlay"
            onClick={() => Setselectedlet(null)}
          >
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>{selectedlet.title}</h2>
              <p>{selectedlet.content}</p>
               <div className="receivers">
      <strong>Получатели:</strong>{" "}
      {selectedlet.receivers
        ? selectedlet.receivers.split(",").join(", ")
        : "нет данных"}
    </div>
            <button onClick={()=>setShowWriteForm(true)}>Ответить</button>
              <button onClick={() => Setselectedlet(null)}>Закрыть</button>
            </div>
          </div>
        )}
        <button onClick={() => SetShowSent(true)}>Отправленные</button>
        <button onClick={() => SetShowSent(false)}>Полученные</button>
      </div>
    </>
  );
}
