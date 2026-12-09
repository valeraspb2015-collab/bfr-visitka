import React from "react";
import { Link } from "react-router-dom";

export const NotFound = () => (
  <div data-testid="not-found-page" className="grid min-h-screen place-items-center bg-[#f3f2ee] px-6 font-body">
    <div className="max-w-md text-center">
      <div className="font-display text-7xl font-semibold text-emerald-700">404</div>
      <h1 className="mt-4 text-xl font-semibold text-stone-900">Визитка не найдена</h1>
      <p className="mt-2 text-sm text-stone-500">Возможно, её ещё не опубликовали или ссылка указана с ошибкой.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-emerald-700 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-800">
        На главную
      </Link>
    </div>
  </div>
);
