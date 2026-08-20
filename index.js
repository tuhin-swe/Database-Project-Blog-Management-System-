const readline = require('node:readline/promises');
const { stdin, stdout } = require('node:process');
const authService = require('./services/auth');
const userModel = require('./models/user');
const blogModel = require('./models/blog');

const rl = readline.createInterface({ input: stdin, output: stdout });
const lineIterator = rl[Symbol.asyncIterator]();

async function ask(question) {
  stdout.write(question);
  const { value, done } = await lineIterator.next();
  if (done) {
    console.log('\nInput closed. Exiting.');
    rl.close();
    process.exit(0);
  }
  return value;
}

let currentUser = null;

function printBlogSummary(b) {
  console.log(`[${b.id}] ${b.blogTitle}`);
}

function printBlogDetail(b) {
  console.log('----------------------------------------');
  console.log(`ID:        ${b.id}`);
  console.log(`Title:     ${b.blogTitle}`);
  console.log(`Category:  ${b.category || 'N/A'}`);
  console.log(`Content:   ${b.blog}`);
  console.log(`Created:   ${b.createAt}`);
  console.log(`Updated:   ${b.updateAt}`);
  console.log('----------------------------------------');
}

async function allBlog() {
  const blogs = await blogModel.getAllBlogs();
  console.log('\n=== All Blogs ===');
  if (blogs.length === 0) {
    console.log('No blogs are found');
    return;
  }
  blogs.forEach((b) => {
    console.log(`[${b.id}] ${b.blogTitle} - by ${b.firstname} ${b.lastname}`);
  });
}

async function registerUser() {
  console.log('\n=== Register ===');
  const firstname = await ask('First name: ');
  const lastname = await ask('Last name: ');
  const email = await ask('Email: ');
  const password = await ask('Password: ');

  try {
    await authService.register({ firstname, lastname, email, password });
    console.log('Registration successful. Please log in.');
  } catch (err) {
    console.log(`Registration failed: ${err.message}`);
  }
}

async function loginUser() {
  console.log('\n=== Login ===');
  const email = await ask('Email: ');
  const password = await ask('Password: ');

  try {
    const user = await authService.login({ email, password });
    currentUser = user;
    console.log(`Welcome, ${user.firstname}!`);
    if (user.role === 'admin') {
      await adminMenuLoop();
    } else {
      await userMenuLoop();
    }
  } catch (err) {
    if (err.message === 'DEACTIVATED') {
      console.log('User is deactivated');
    } else {
      console.log(err.message);
    }
  }
}

// ---------- Regular user actions ----------

async function viewMyBlogs() {
  const blogs = await blogModel.getBlogsByUser(currentUser.id);
  console.log('\n=== Your Blogs ===');
  if (blogs.length === 0) {
    console.log('No blogs are found');
    return;
  }
  blogs.forEach(printBlogSummary);
}

async function searchBlog() {
  const term = await ask('Enter blog ID or title: ');
  const results = await blogModel.findBlogByIdOrTitle(term);
  if (results.length === 0) {
    console.log('No matching blog found');
    return;
  }
  results.forEach(printBlogDetail);
}

async function createBlogEntry() {
  console.log('\n=== Create Blog ===');
  const blogTitle = await ask('Title: ');
  const blog = await ask('Content: ');
  const category = await ask('Category: ');
  const id = await blogModel.createBlog({ userId: currentUser.id, blogTitle, blog, category });
  console.log(`Blog created with ID ${id}`);
}

async function updateBlogEntry() {
  const id = await ask('Enter blog ID to update: ');
  const existing = await blogModel.findBlogById(id);
  if (!existing || existing.userId !== currentUser.id) {
    console.log('Blog not found');
    return;
  }
  const blogTitle = (await ask(`Title [${existing.blogTitle}]: `)) || existing.blogTitle;
  const blog = (await ask(`Content [${existing.blog}]: `)) || existing.blog;
  const category = (await ask(`Category [${existing.category || ''}]: `)) || existing.category;
  await blogModel.updateBlog(id, { blogTitle, blog, category });
  console.log('Blog updated');
}

async function deleteBlogEntry() {
  const id = await ask('Enter blog ID to delete: ');
  const existing = await blogModel.findBlogById(id);
  if (!existing || existing.userId !== currentUser.id) {
    console.log('Blog not found');
    return;
  }
  await blogModel.deleteBlog(id);
  console.log('Blog deleted');
}

async function userMenuLoop() {
  const blogs = await blogModel.getBlogsByUser(currentUser.id);
  if (blogs.length === 0) {
    console.log('No blogs are found');
  } else {
    console.log('Your blogs:');
    blogs.forEach(printBlogSummary);
  }

  let exit = false;
  while (!exit) {
    console.log('\n=== User Menu ===');
    console.log('1. View Your Blogs');
    console.log('2. Search Blog by ID/Title');
    console.log('3. Create Blog');
    console.log('4. Update Blog');
    console.log('5. Delete Blog');
    console.log('6. Logout');
    const choice = await ask('Select an option: ');

    switch (choice) {
      case '1':
        await viewMyBlogs();
        break;
      case '2':
        await searchBlog();
        break;
      case '3':
        await createBlogEntry();
        break;
      case '4':
        await updateBlogEntry();
        break;
      case '5':
        await deleteBlogEntry();
        break;
      case '6':
        currentUser = null;
        exit = true;
        break;
      default:
        console.log('Invalid option');
    }
  }
}

// ---------- Admin actions ----------

async function allUsers() {
  const users = await userModel.getAllUsers();
  console.log('\n=== All Users ===');
  users.forEach((u) => {
    console.log(
      `[${u.id}] ${u.firstname} ${u.lastname} - ${u.email} - role: ${u.role} - active: ${!!u.isActive}`
    );
  });
}

async function allUsersBlog() {
  await allBlog();
}

async function updateUserStatus() {
  const id = await ask('Enter user ID to update: ');
  const user = await userModel.findById(id);
  if (!user) {
    console.log('User not found');
    return;
  }
  const input = (await ask('Set isActive (true/false): ')).trim().toLowerCase();
  if (input !== 'true' && input !== 'false') {
    console.log('Invalid value, expected true or false');
    return;
  }
  await userModel.updateIsActive(id, input === 'true');
  console.log('User status updated');
}

async function deleteUserEntry() {
  const id = await ask('Enter user ID to delete: ');
  await userModel.deleteUser(id);
  console.log('User deleted');
}

async function deleteAnyBlog() {
  const id = await ask('Enter blog ID to delete: ');
  await blogModel.deleteBlog(id);
  console.log('Blog deleted');
}

async function adminMenuLoop() {
  let exit = false;
  while (!exit) {
    console.log('\n=== Admin Menu ===');
    console.log('1. View All Users');
    console.log('2. View All Blogs');
    console.log('3. Search Blog by ID/Title');
    console.log('4. Update User');
    console.log('5. Delete User');
    console.log('6. Delete Blog');
    console.log('7. Logout');
    const choice = await ask('Select an option: ');

    switch (choice) {
      case '1':
        await allUsers();
        break;
      case '2':
        await allUsersBlog();
        break;
      case '3':
        await searchBlog();
        break;
      case '4':
        await updateUserStatus();
        break;
      case '5':
        await deleteUserEntry();
        break;
      case '6':
        await deleteAnyBlog();
        break;
      case '7':
        currentUser = null;
        exit = true;
        break;
      default:
        console.log('Invalid option');
    }
  }
}

// ---------- Entry point ----------

async function mainMenuLoop() {
  let exit = false;
  while (!exit) {
    console.log('\n=== Blog Console ===');
    console.log('1. View All Blogs');
    console.log('2. Login');
    console.log('3. Register');
    console.log('4. Exit');
    const choice = await ask('Select an option: ');

    switch (choice) {
      case '1':
        await allBlog();
        break;
      case '2':
        await loginUser();
        break;
      case '3':
        await registerUser();
        break;
      case '4':
        exit = true;
        break;
      default:
        console.log('Invalid option');
    }
  }
  console.log('Goodbye!');
  rl.close();
  process.exit(0);
}

mainMenuLoop().catch((err) => {
  console.error('Fatal error:', err.message);
  rl.close();
  process.exit(1);
});
