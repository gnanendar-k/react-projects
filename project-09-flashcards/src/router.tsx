import { createBrowserRouter, redirect } from 'react-router'
import Layout from './components/Layout/Layout'
import LoadingScreen from './components/LoadingScreen/LoadingScreen'
import RouteError from './components/RouteError/RouteError'
import { lazyRoute } from './utils/lazyRoute'
import { deckListLoader } from './pages/DeckListPage/loader'
import { deleteDeckAction } from './pages/DeckListPage/action'
import { createDeckAction } from './pages/NewDeckPage/action'
import { deckLoader } from './pages/DeckDetailPage/loader'
import { addCardAction } from './pages/DeckDetailPage/action'
import { studyLoader } from './pages/StudyPage/loader'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    hydrateFallbackElement: <LoadingScreen />,
    errorElement: <RouteError />,
    children: [
      { index: true, loader: () => redirect('/decks') },
      {
        path: 'decks',
        children: [
          {
            index: true,
            loader: deckListLoader,
            action: deleteDeckAction,
            lazy: lazyRoute(() => import('./pages/DeckListPage/DeckListPage')),
          },
          {
            path: 'new',
            action: createDeckAction,
            lazy: lazyRoute(() => import('./pages/NewDeckPage/NewDeckPage')),
          },
          {
            path: ':deckId',
            children: [
              {
                index: true,
                loader: deckLoader,
                action: addCardAction,
                lazy: lazyRoute(() => import('./pages/DeckDetailPage/DeckDetailPage')),
              },
              {
                path: 'study',
                loader: studyLoader,
                lazy: lazyRoute(() => import('./pages/StudyPage/StudyPage')),
              },
            ],
          },
        ],
      },
      { path: '*', lazy: lazyRoute(() => import('./pages/NotFoundPage/NotFoundPage')) },
    ],
  },
])
