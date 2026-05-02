const { DataTypes, Model } = require("sequelize");

class Project extends Model {
  static initModel(sequelize) {
    Project.init(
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
        description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        dueDate: {
          type: DataTypes.DATEONLY,
        },
        ownerId: {
          type: DataTypes.UUID,
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: "Project",
        tableName: "projects",
      },
    );
  }

  static associate(models) {
    Project.belongsTo(models.User, { foreignKey: "ownerId", as: "owner" });
    Project.belongsToMany(models.User, {
      through: models.ProjectMember,
      foreignKey: "projectId",
      as: "members",
    });
    Project.hasMany(models.Task, { foreignKey: "projectId", as: "tasks" });
  }
}

module.exports = Project;
