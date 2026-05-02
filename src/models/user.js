const { DataTypes, Model } = require("sequelize");
const bcrypt = require("bcrypt");

class User extends Model {
  static initModel(sequelize) {
    User.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
          validate: {
            isEmail: true,
          },
        },
        passwordHash: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        role: {
          type: DataTypes.ENUM("Admin", "Member"),
          defaultValue: "Member",
        },
      },
      {
        sequelize,
        modelName: "User",
        tableName: "users",
      },
    );

    User.beforeCreate(async (user) => {
      user.passwordHash = await bcrypt.hash(user.passwordHash, 10);
    });
  }

  static associate(models) {
    User.hasMany(models.Project, {
      foreignKey: "ownerId",
      as: "ownedProjects",
    });
    User.belongsToMany(models.Project, {
      through: models.ProjectMember,
      foreignKey: "userId",
      as: "projects",
    });
    User.hasMany(models.Task, {
      foreignKey: "assigneeId",
      as: "assignedTasks",
    });
    User.hasMany(models.Task, { foreignKey: "createdBy", as: "createdTasks" });
  }

  validPassword(password) {
    return bcrypt.compare(password, this.passwordHash);
  }
}

module.exports = User;
