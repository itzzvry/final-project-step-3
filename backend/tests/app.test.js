const request = require('supertest')
const app = require("../index")
const db = require("../database")
jest.mock("../database")
const SECRET = "secret_key_123"
describe("POST /register", () => {
  it("успешная регистрация", async () => {
    db.run.mockImplementation((query, params, callback) => {
      callback.call({ lastID: 1 }, null);
    });

    const res = await request(app)
      .post("/register")
      .send({
        login: "test",
        password: "123",
        role: "user",
        group_name: "10И1",
        name: "Ivan",
        surname: "Petrov"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(1);
  });

  it("ошибка: логин уже существует", async () => {
    db.run.mockImplementation((q, p, cb) => {
      cb({ message: "UNIQUE constraint failed" });
    });

    const res = await request(app)
      .post("/register")
      .send({ login: "test", password: "123" });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("there is a user with the same login");
  });
});
describe("POST /login", () => {
  it("успешный вход", async () => {
    const hashed = require("bcrypt").hashSync("123", 10);

    db.get.mockImplementation((q, p, cb) => {
      cb(null, { id: 1, login: "test", password: hashed, role: "user" });
    });

    const res = await request(app)
      .post("/login")
      .send({ login: "test", password: "123" });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.id).toBe(1);
  });

  it("ошибка: неправильный пароль", async () => {
    const hashed = require("bcrypt").hashSync("123", 10);

    db.get.mockImplementation((q, p, cb) => {
      cb(null, { id: 1, login: "test", password: hashed, role: "user" });
    });

    const res = await request(app)
      .post("/login")
      .send({ login: "test", password: "wrong" });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("password is wrong");
  });
});
describe("POST /login", () => {
  it("успешный вход", async () => {
    const hashed = require("bcrypt").hashSync("123", 10);

    db.get.mockImplementation((q, p, cb) => {
      cb(null, { id: 1, login: "test", password: hashed, role: "user" });
    });

    const res = await request(app)
      .post("/login")
      .send({ login: "test", password: "123" });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.id).toBe(1);
  });

  it("ошибка: неправильный пароль", async () => {
    const hashed = require("bcrypt").hashSync("123", 10);

    db.get.mockImplementation((q, p, cb) => {
      cb(null, { id: 1, login: "test", password: hashed, role: "user" });
    });

    const res = await request(app)
      .post("/login")
      .send({ login: "test", password: "wrong" });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("password is wrong");
  });
});
const jwt = require("jsonwebtoken");
const token = jwt.sign({ id: 1, role: "user" }, SECRET);
describe("GET /me", () => {
  it("возвращает данные пользователя", async () => {
    db.get.mockImplementation((q, p, cb) => {
      cb(null, { id: 1, login: "test", role: "user" });
    });

    const res = await request(app)
      .get("/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(1);
  });
});
describe("POST /channels", () => {
  it("создаёт канал", async () => {
    db.run.mockImplementation((q, p, cb) => {
      cb.call({ lastID: 10 }, null);
    });

    const res = await request(app)
      .post("/channels")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "MyChannel", description: "Test" });

    expect(res.statusCode).toBe(201);
    expect(res.body.id).toBe(10);
  });
});





