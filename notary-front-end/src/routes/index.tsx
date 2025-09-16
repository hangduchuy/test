import ROUTES from 'constants/route';
import useCurrentLoggedInUser from 'hooks/apollo/queries/useCurrentLoggedInUser';
import React, { lazy } from 'react';
import { Switch } from 'react-router-dom';
import { CompanyRoleEnum, RoleEnum } from 'types/user';

import { FallbackProvider } from '../components/Fallback/FallbackProvider';
import { PrivateRoute, RoleProtectedRoute } from './routing';

const UserWizard = lazy(() => import('components/UserWizard'));
const Dashboard = lazy(() => import('pages/Dashboard'));
const Users = lazy(() => import('pages/Users'));
const Profile = lazy(() => import('pages/Profile'));
const Accounting = lazy(() => import('pages/Accounting'));
const AccountingDetail = lazy(() => import('pages/AccountingDetail'));
const Appointments = lazy(() => import('pages/Appointments'));
const AutoAssignAppointment = lazy(() => import('pages/AutoAssignAppointment'));
const Company = lazy(() => import('pages/Company'));
const PageNotFound = lazy(() => import('pages/Errors/PageNotFound'));
const NotaryAppointments = lazy(() => import('pages/HistoryAppointment'));
const ManageLocations = lazy(() => import('pages/ManageLocations'));
const ServiceTypes = lazy(() => import('pages/ServiceTypes'));
const SystemLog = lazy(() => import('pages/SystemLog'));
const Transaction = lazy(() => import('pages/Transaction'));
const Transactions = lazy(() => import('pages/Transactions'));

const App: React.FC<{ match: any }> = () => {
  const user = useCurrentLoggedInUser();
  // const userCompanyRole = user.companyRole;
  const userManagementAccess =
    user.usersLocations?.some((uL) => uL.manageUsersPermission) ||
    user.role === RoleEnum.ADMIN ||
    user.companyRole === CompanyRoleEnum.ADMIN;
  return (
    <FallbackProvider>
      <div className='gx-content-container'>
        <Switch>
          <PrivateRoute exact path={ROUTES.USER_WIZARD} component={UserWizard} />

          <RoleProtectedRoute
            allow={[RoleEnum.ADMIN, RoleEnum.CLIENT]}
            blocked={!userManagementAccess}
            exact
            path={ROUTES.USERS}
            component={Users}
          />

          <PrivateRoute exact path={ROUTES.PROFILE} component={Profile} />

          <RoleProtectedRoute
            allow={[RoleEnum.ADMIN, RoleEnum.CLIENT]}
            exact
            path={ROUTES.TRANSACTIONS}
            component={Transactions}
          />

          <RoleProtectedRoute
            allow={[RoleEnum.CLIENT]}
            exact
            path={ROUTES.TRANSACTION_CREATE}
            component={Transaction}
          />

          <RoleProtectedRoute allow={[RoleEnum.CLIENT]} exact path={ROUTES.COMPANY} component={Company} />

          <RoleProtectedRoute
            allow={[RoleEnum.ADMIN, RoleEnum.CLIENT]}
            exact
            path={ROUTES.TRANSACTION_DETAIL}
            component={Transaction}
          />

          <RoleProtectedRoute
            allow={[RoleEnum.ADMIN, RoleEnum.CLIENT, RoleEnum.SIGNATORY]}
            exact
            path={ROUTES.APPOINTMENT_AUTO_ASSIGN}
            component={AutoAssignAppointment}
          />

          <RoleProtectedRoute allow={[RoleEnum.ADMIN]} exact path={ROUTES.APPOINTMENTS} component={Appointments} />

          <RoleProtectedRoute
            allow={[RoleEnum.ADMIN, RoleEnum.CLIENT]}
            exact
            path={ROUTES.SERVICE_TYPES}
            component={ServiceTypes}
          />

          <RoleProtectedRoute
            allow={[RoleEnum.NOTARY, RoleEnum.SIGNATORY]}
            exact
            path={ROUTES.HISTORY_APPOINTMENTS}
            component={NotaryAppointments}
          />

          <RoleProtectedRoute
            allow={[RoleEnum.NOTARY, RoleEnum.SIGNATORY]}
            exact
            path={ROUTES.ACTIVE_APPOINTMENTS}
            component={NotaryAppointments}
          />

          <PrivateRoute exact path={ROUTES.ACCOUNTING} component={Accounting} />

          <PrivateRoute exact path={ROUTES.ACCOUNTING_DETAIL} component={AccountingDetail} />

          <RoleProtectedRoute allow={[RoleEnum.ADMIN]} exact path={ROUTES.SYSTEM_LOG} component={SystemLog} />

          <RoleProtectedRoute
            allow={[RoleEnum.CLIENT]}
            exact
            path={ROUTES.COMPANY_LOCATION}
            component={ManageLocations}
          />

          <PrivateRoute path='/' exact component={Dashboard} />

          <PrivateRoute path='/' failureRedirect={ROUTES.PAGE_NOT_FOUND}>
            <PageNotFound />
          </PrivateRoute>
        </Switch>
      </div>
    </FallbackProvider>
  );
};
export default App;
