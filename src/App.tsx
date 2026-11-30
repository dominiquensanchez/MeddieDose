import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { routes } from './routes';
import { Welcome } from './screens/Welcome';
import { Today } from './screens/Today';
import { CheckIn } from './screens/CheckIn';
import { Routine } from './screens/Routine';
import { LogConcern } from './screens/LogConcern';
import { ConcernSaved } from './screens/ConcernSaved';
import { MeddieAI } from './screens/MeddieAI';
import { MyList } from './screens/MyList';
import { Appointment } from './screens/Appointment';
import { AfterVisit } from './screens/AfterVisit';
import { Appointments } from './screens/Appointments';
import { AddVisit } from './screens/AddVisit';
import { MyMeds } from './screens/MyMeds';
import { AddMed } from './screens/AddMed';
import { AddRefill } from './screens/AddRefill';
import { MedDetail } from './screens/MedDetail';
import { AskQuestion } from './screens/AskQuestion';
import { Circles } from './screens/Circles';
import { CircleGroup } from './screens/CircleGroup';
import { CirclePost } from './screens/CirclePost';

/** Each screen scrolls inside its own body; start every new screen at the top. */
function ScrollReset() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.querySelector('.screen__body')?.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollReset />
      <Routes>
        <Route path={routes.welcome} element={<Welcome />} />
        <Route path={routes.today} element={<Today />} />
        <Route path={routes.checkIn} element={<CheckIn />} />
        <Route path={routes.routine} element={<Routine />} />
        <Route path={routes.logConcern} element={<LogConcern />} />
        <Route path={routes.concernSaved} element={<ConcernSaved />} />
        <Route path={routes.meddie} element={<MeddieAI />} />
        <Route path={routes.myList} element={<MyList />} />
        <Route path={routes.appointment} element={<Appointment />} />
        <Route path={routes.afterVisit} element={<AfterVisit />} />
        <Route path={routes.appointments} element={<Appointments />} />
        <Route path={routes.addVisit} element={<AddVisit />} />
        <Route path={routes.meds} element={<MyMeds />} />
        <Route path={routes.addMed} element={<AddMed />} />
        <Route path={routes.addRefill} element={<AddRefill />} />
        <Route path={routes.medDetail} element={<MedDetail />} />
        <Route path={routes.askQuestion} element={<AskQuestion />} />
        <Route path={routes.circles} element={<Circles />} />
        <Route path={routes.circleGroup} element={<CircleGroup />} />
        <Route path={routes.circlePost} element={<CirclePost />} />
        <Route path="*" element={<Navigate to={routes.today} replace />} />
      </Routes>
    </>
  );
}
