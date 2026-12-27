import ReactDOM from 'react-dom/client';
import 'material-symbols/outlined.css';
import './index.css';
import App from './live/Portal';
import map from '../pilot/references/layout.png';
import air from '../pilot/references/aerial.png';
window.mrReference={map,air};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <App />
);
