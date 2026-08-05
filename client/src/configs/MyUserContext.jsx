import { createContext, useContext, useReducer } from 'react';
import Cookies from 'js-cookie';
import MyUserReducer from '../reducers/MyUserReducer';

const MyUserContext = createContext()

 export const MyUserProvider = ({ children }) => {
    const cookieUser = Cookies.get("user"); // Dùng .get() thay vì .load()
    const initialState = cookieUser ? JSON.parse(cookieUser) : null; // Phải parse từ chuỗi về lại Object
    const [user, dispatch] = useReducer(MyUserReducer, initialState);

    return (
        <MyUserContext.Provider value={{ user, dispatch }}>
            {children}
        </MyUserContext.Provider>
    )
 }

 // eslint-disable-next-line react-refresh/only-export-components
 export const useMyUser = () => useContext(MyUserContext);
