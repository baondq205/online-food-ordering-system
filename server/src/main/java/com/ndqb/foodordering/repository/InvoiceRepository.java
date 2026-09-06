package com.ndqb.foodordering.repository;

import com.ndqb.foodordering.pojo.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
}
