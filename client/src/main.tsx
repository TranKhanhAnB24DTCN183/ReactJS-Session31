import React from 'react';
import ReactDOM from 'react-dom/client';
import 'antd/dist/reset.css';
import { RouterProvider } from 'react-router-dom';
import routers from './routers';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={routers} />
  </React.StrictMode>
);
