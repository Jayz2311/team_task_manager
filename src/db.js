const { Sequelize } = require("sequelize");
const dotenv = require("dotenv");

dotenv.config();

const NODE_ENV = process.env.NODE_ENV || "development";
const isProduction = NODE_ENV === "production";
const connectionString = process.env.DATABASE_URL || "sqlite:./database.sqlite";

if (isProduction && !process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required in production");
}

const sequelize = new Sequelize(connectionString, {
  logging: !isProduction,
  dialect: process.env.DATABASE_URL ? "postgres" : "sqlite",
  dialectOptions: process.env.DATABASE_URL
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : undefined,
});

const User = require("./models/user");
const Project = require("./models/project");
const ProjectMember = require("./models/projectMember");
const Task = require("./models/task");

User.initModel(sequelize);
Project.initModel(sequelize);
ProjectMember.initModel(sequelize);
Task.initModel(sequelize);

User.associate({ Project, ProjectMember, Task });
Project.associate({ User, ProjectMember, Task });
ProjectMember.associate({ User, Project });
Task.associate({ User, Project });

module.exports = {
  sequelize,
  User,
  Project,
  ProjectMember,
  Task,
};
