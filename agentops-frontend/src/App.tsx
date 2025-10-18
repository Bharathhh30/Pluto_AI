import React, { useState } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import Landing from './Pages/Landing'
import Chat from './Pages/Chat'
import Post from './Pages/Post';



export default function App() {
  const [jwt, setJwt] = useState<string>("");
  const [userId,setUserId] = useState<string>("");

  
  const router = createBrowserRouter([
    {
      path : "/",
      element : <Landing />,
    },
    {
      path : "/chat",
      element : <Chat/>,
    },
    {
      path : "/post",
      element : <Post  />, 
    }
  ])

  return (
    <RouterProvider router={router} />
  )
}
