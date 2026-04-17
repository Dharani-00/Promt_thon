
package com.retailai.repository;

import com.retailai.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByUserId(String userId);

    List<OrderItem> findByOrderId(String orderId);
}
