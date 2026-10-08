package com.ndqb.foodordering.service.impl;

import com.ndqb.foodordering.dto.response.ShipperResponse;
import com.ndqb.foodordering.mapper.ShipperMapper;
import com.ndqb.foodordering.pojo.Shipper;
import com.ndqb.foodordering.pojo.User;
import com.ndqb.foodordering.repository.OrderRepository;
import com.ndqb.foodordering.repository.ShipperRatingRepository;
import com.ndqb.foodordering.repository.ShipperRepository;
import com.ndqb.foodordering.service.CloudinaryService;
import com.ndqb.foodordering.service.RoleService;
import com.ndqb.foodordering.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.mock.web.MockMultipartFile;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class ShipperAvatarTest {
    private final UserService users = mock(UserService.class);
    private final CloudinaryService cloudinary = mock(CloudinaryService.class);
    private final ShipperRepository shippers = mock(ShipperRepository.class);
    private final ShipperMapper mapper = mock(ShipperMapper.class);
    private final ShipperRatingRepository ratings = mock(ShipperRatingRepository.class);
    private final ShipperServiceImpl service = new ShipperServiceImpl(
            mock(StringRedisTemplate.class),
            users,
            mock(RoleService.class),
            cloudinary,
            shippers,
            mock(OrderRepository.class),
            mapper,
            ratings);

    @Test
    void uploadsAndUpdatesCurrentShipperAvatar() throws Exception {
        User user = new User();
        user.setId(20L);
        Shipper shipper = new Shipper();
        shipper.setId(20L);
        shipper.setUser(user);
        MockMultipartFile avatar = new MockMultipartFile(
                "avatar", "avatar.png", "image/png", new byte[]{1, 2, 3});
        ShipperResponse mapped = new ShipperResponse();

        when(users.getUserEntityByUsername("shipper")).thenReturn(user);
        when(shippers.findById(20L)).thenReturn(Optional.of(shipper));
        when(cloudinary.upLoadImage(avatar)).thenReturn("https://res.cloudinary.com/avatar.png");
        when(mapper.toResponse(shipper)).thenReturn(mapped);

        ShipperResponse result = service.updateAvatar("shipper", avatar);

        assertThat(result).isSameAs(mapped);
        assertThat(user.getAvatar()).isEqualTo("https://res.cloudinary.com/avatar.png");
        verify(cloudinary).upLoadImage(avatar);
    }

    @Test
    void rejectsUnsupportedAvatarBeforeUpload() {
        MockMultipartFile avatar = new MockMultipartFile(
                "avatar", "avatar.svg", "image/svg+xml", new byte[]{1});

        assertThatThrownBy(() -> service.updateAvatar("shipper", avatar))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("JPG, PNG hoặc WebP");
        verifyNoInteractions(cloudinary);
    }
}
