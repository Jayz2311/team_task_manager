const { DataTypes, Model } = require("sequelize");

class ProjectMember extends Model {
  static initModel(sequelize) {
    ProjectMember.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        projectId: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: "ProjectMember",
        tableName: "project_members",
        timestamps: false,
        indexes: [{ unique: true, fields: ["projectId", "userId"] }],
      },
    );
  }

  static associate(models) {
    ProjectMember.belongsTo(models.Project, { foreignKey: "projectId" });
    ProjectMember.belongsTo(models.User, { foreignKey: "userId" });
  }
}

module.exports = ProjectMember;
