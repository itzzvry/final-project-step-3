import axios from "axios"


const delay = (ms) => new Promise (res => setTimeout(res,ms))
let users= JSON.parse(localStorage.getItem("users"))||[];
const fakePosts = Array.from({length:25},(_,i) =>({
    id : i+1,
    title: `Post ${i+1}`,
    content: `Content of post ${i + 1}`,
    

}));
export const registerUser = async (user) =>{
    await delay(700);
    const exists = users.find(u=>u.username === user.username)
    if (exists){
        throw{response: {data:{message :"Пользователь уже существует"}}}
    }
  
    if (user.password.length>6){
        users.push(user)
         localStorage.setItem("users", JSON.stringify(users))
            return {data: {message: "Регистрация успешна"}}
            
    }
    
   

}
export const loginUser = async ({username,password})=>{
    await delay (500);
    const user = users.find(u=>u.username===username&&u.password===password);
    if (!user){
        throw {response:{data:{message: "Wrong password or login"}}};
    }
    return {data:{message:"Успешный вход"}}
}
export const getPosts = async (page) =>{
    await delay(500)
    const pageSize = 5;
    const start = (page-1)*pageSize;
    const end = start + pageSize
    return{
        data: fakePosts.slice(start,end)
    }
}

