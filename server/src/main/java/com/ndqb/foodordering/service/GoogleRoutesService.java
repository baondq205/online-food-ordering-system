package com.ndqb.foodordering.service;

import com.ndqb.foodordering.dto.response.Coordinate;
import com.ndqb.foodordering.dto.response.GoogleRouteResult;

public interface GoogleRoutesService {
    GoogleRouteResult caculateRoute(Coordinate origin, Coordinate destination);
   
}
