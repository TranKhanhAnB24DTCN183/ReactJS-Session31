import { createBrowserRouter } from 'react-router-dom';
import Manager from '../components/Manager';
import ListPost from '../pages/ListPost';

const routers = createBrowserRouter([
  {
    path: '/manager',
    element: <Manager />
  },
  {
    path: '/list-post',
    element: <ListPost />
  }
]);

export default routers;
