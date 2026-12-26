import {
  createUserApi,
  deleteUserApi,
  getUserByIdApi,
  listUsersApi,
  updateUserApi,
  changeUserPlanApi,
} from "@/lib/api/users.api";

export const adminUsersApi = {
  listUsers: listUsersApi,
  getUserById: getUserByIdApi,
  createUser: createUserApi,
  updateUser: updateUserApi,
  deleteUser: deleteUserApi,
  changeUserPlan: changeUserPlanApi,
};
