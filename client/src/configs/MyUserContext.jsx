import { createContext, useContext, useReducer } from "react";
import Cookies from "js-cookie";
import MyUserReducer from "../reducers/MyUserReducer";

const MyUserContext = createContext();

export const MyUserProvider = ({ children }) => {
  const cookieUser = Cookies.get("user");
  const initialState = cookieUser ? JSON.parse(cookieUser) : null;
  const [user, dispatch] = useReducer(MyUserReducer, initialState);

  return (
    <MyUserContext.Provider value={{ user, dispatch }}>
      {children}
    </MyUserContext.Provider>
  );
};

export const useMyUser = () => useContext(MyUserContext);
