const express = require("express");
const cookieParser = require("cookie-parser");
const csrf = require("csurf");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set("view engine", "ejs");


const csrfProtection = csrf({ cookie: true });

let user = {
  id: 1,
  email: "user@example.com",
};


function checkOrigin(req, res, next) {
  const origin = req.get("origin");
  const referer = req.get("referer");

  if (
    (origin && !origin.includes("localhost:3000")) ||
    (referer && !referer.includes("localhost:3000"))
  ) {
    return res.status(403).send("Запрос отклонён: неверный источник");
  }

  next();
}

app.get("/", csrfProtection, (req, res) => {
  res.render("profile", {
    email: user.email,
    csrfToken: req.csrfToken(),
  });
});

app.post("/update-email", checkOrigin, csrfProtection, (req, res) => {
  const newEmail = req.body.email;
  if (!newEmail) {
    return res.send("Email обязателен");
  }
  user.email = newEmail;
  res.redirect("/");
});


app.use((err, req, res, next) => {
  if (err.code === "EBADCSRFTOKEN") {
    return res.status(403).send("Недействительный CSRF-токен");
  }
  next(err);
});

app.listen(3000, () => console.log("Сервер запущен на http://localhost:3000"));