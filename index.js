import express from "express";
import bodyParser from "body-parser";
import multer from "multer";
import path from "path";

var app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// menyimpan upload
var dataID = [];

// menyimpan image
// Konfigurasi penyimpanan disk
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "public/image");
  },
  filename: (req, file, cb) => {
    // Menamai file dengan timestamp agar unik
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

// get request -------------------------------------------------------

app.get("/", function (req, res) {
  res.render("index.ejs", { posts: dataID });
});

app.get("/detail/:id", function (req, res) {
  const postId = parseInt(req.params.id);

  const post = dataID.find(function (item) {
    return item.id == postId;
  });

  if (!post) {
    return res.send("Post tidak ditemukan");
  }

  res.render("detail.ejs", { post: post });
});

app.get("/create", function (req, res) {
  res.render("create.ejs");
});

app.get("/edit", function (req, res) {
  res.render("edit.ejs", { posts: dataID });
});

app.get("/editDetail/:id", function (req, res) {
  const postId = parseInt(req.params.id);

  const post = dataID.find(function (item) {
    return item.id == postId;
  });

  if (!post) {
    return res.send("Post tidak ditemukan");
  }

  res.render("editDetail.ejs", { post: post });
});

// post request -------------------------------------------------------

app.post("/posting", upload.single("image"), function (req, res) {
  const today = new Date();

  // Ambil nama file yang baru saja diunggah dari req.file
  // Jika tidak ada file, berikan nilai default atau null
  const imageName = req.file ? req.file.filename : null;

  dataID.push({
    id: Date.now(),
    title: req.body.title,
    description: req.body.description,
    content: req.body.content,
    image: imageName,
    dateMonthYear: today.toLocaleDateString("en-GB"),
  });

  // console.log("Data dan gambar berhasil diunggah:", imageName);
  res.redirect("/");
});

app.post("/editPost/:id", upload.single("image"), function (req, res) {
  const postId = parseInt(req.params.id);

  const post = dataID.find((item) => item.id === postId);

  if (!post) {
    return res.send("Post tidak ditemukan");
  }

  // Update data
  post.title = req.body.title;
  post.description = req.body.description;
  post.content = req.body.content;

  // Jika ada gambar baru diupload
  if (req.file) {
    post.image = req.file.filename;
  }

  res.redirect("/editDetail/" + postId);
});

// delete request -------------------------------------------------------

app.get("/delete/:id", function (req, res) {
  const postId = parseInt(req.params.id);

  dataID = dataID.filter((item) => item.id !== postId);

  res.redirect("/");
});

app.listen(3000, function () {
  console.log("This service run in port 3000");
});
