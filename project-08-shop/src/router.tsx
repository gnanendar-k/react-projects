import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout/Layout'
import LoadingScreen from './components/LoadingScreen/LoadingScreen'
import RouteError from './components/RouteError/RouteError'
import { lazyRoute } from './utils/lazyRoute'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    hydrateFallbackElement: <LoadingScreen />,
    errorElement: <RouteError />,
    children: [
      { index: true, lazy: lazyRoute(() => import('./pages/HomePage/HomePage')) },
      { path: 'products', lazy: lazyRoute(() => import('./pages/ProductsPage/ProductsPage')) },
      {
        path: 'products/:id',
        lazy: lazyRoute(() => import('./pages/ProductDetailsPage/ProductDetailsPage')),
      },
      { path: 'cart', lazy: lazyRoute(() => import('./pages/CartPage/CartPage')) },
      { path: 'checkout', lazy: lazyRoute(() => import('./pages/CheckoutPage/CheckoutPage')) },
      {
        path: 'order-confirmation/:orderId',
        lazy: lazyRoute(() => import('./pages/ConfirmationPage/ConfirmationPage')),
      },
      { path: '*', lazy: lazyRoute(() => import('./pages/NotFoundPage/NotFoundPage')) },
    ],
  },
])
