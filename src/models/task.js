const { DataTypes, Model } = require("sequelize");

class Task extends Model {
  static initModel(sequelize) {
    Task.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        title: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        status: {
          type: DataTypes.ENUM("Todo", "In Progress", "Done"),
          defaultValue: "Todo",
        },
        dueDate: {
          type: DataTypes.DATEONLY,
        },
        projectId: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        assigneeId: {
          type: DataTypes.UUID,
        },
        createdBy: {
          type: DataTypes.UUID,
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: "Task",
        tableName: "tasks",
      },
    );
  }

  static associate(models) {
    Task.belongsTo(models.Project, { foreignKey: "projectId", as: "project" });
    Task.belongsTo(models.User, { foreignKey: "assigneeId", as: "assignee" });
    Task.belongsTo(models.User, { foreignKey: "createdBy", as: "creator" });
  }
}

module.exports = Task;
